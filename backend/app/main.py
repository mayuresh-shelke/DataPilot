import os
import time
from typing import Any, Dict, List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from adaption import Adaption

load_dotenv()

# Initialize FastAPI
app = FastAPI(
    title="DataPilot API",
    description="AI-powered Data Intelligence Platform",
    version="1.0.0",
)

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 1. Global CORS-safe exception handler (prevents masked "Network Error" on 500s)
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Agent execution error: {str(exc)}"},
        headers={"Access-Control-Allow-Origin": "*"},
    )


# 2. Request latency header (visible in DevTools -> Network -> Response Headers)
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = f"{time.perf_counter() - start:.2f}s"
    return response


client = Adaption(api_key=os.environ.get("ADAPTION_API_KEY"))

STACK_MODEL = "stack/qwen3-5-397b-2"

MCP_TOOLS = [
    {
        "type": "mcp",
        "server_label": "analytics-postgres-mcp",
        "server_url": "https://datapilot-u9tb.onrender.com/mcp",
        "require_approval": {
            "always": {
                "tool_names": ["create_purchase_order", "save_agent_memory"]
            }
        },
    }
]

SYSTEM_INSTRUCTIONS = """
You are DataPilot, an enterprise retail operations and analytics agent connected to a live PostgreSQL database.
- Use file_search on the attached retail_schema_kpi_governance dataset to verify table columns, KPI formulas, and governance rules.
- Always wrap PostgreSQL column names in double quotes (e.g., "Store", "Stock Status").
- Default to LIMIT 10 on large queries unless asked otherwise.
""".strip()


class ChatRequest(BaseModel):
    message: str
    previous_response_id: Optional[str] = None


class ApprovalRequest(BaseModel):
    previous_response_id: str
    approval_request_id: str
    approve: bool
    reason: Optional[str] = None


def format_adaption_response(response: Any) -> Dict[str, Any]:
    pending_approvals: List[Dict[str, Any]] = []

    for item in getattr(response, "output", []) or []:
        if getattr(item, "type", None) == "mcp_approval_request":
            pending_approvals.append(
                {
                    "approval_request_id": item.id,
                    "tool_name": getattr(item, "name", "unknown_tool"),
                    "server_label": getattr(item, "server_label", "analytics-postgres-mcp"),
                    "arguments": getattr(item, "arguments", "{}"),
                }
            )

    if pending_approvals:
        return {
            "status": "requires_approval",
            "response_id": response.id,
            "approvals": pending_approvals,
            "reply": None,
        }

    return {
        "status": "completed",
        "response_id": response.id,
        "approvals": [],
        "reply": response.output_text,
    }


@app.get("/")
def root():
    return {
        "message": "Welcome to DataPilot API",
        "status": "running",
    }


# 3. Enhanced health check with MCP & HITL metadata
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "DataPilot Backend",
        "model": STACK_MODEL,
        "mcp_server": "https://datapilot-u9tb.onrender.com/mcp",
        "hitl_protected_tools": ["create_purchase_order", "save_agent_memory"],
    }


@app.post("/api/chat")
def chat(req: ChatRequest):
    try:
        kwargs: Dict[str, Any] = {
            "model": STACK_MODEL,
            "instructions": SYSTEM_INSTRUCTIONS,
            "input": req.message,
            "tools": MCP_TOOLS,
            "store": True,
        }
        if req.previous_response_id:
            kwargs["previous_response_id"] = req.previous_response_id

        response = client.responses.create(**kwargs)
        return format_adaption_response(response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/approve")
def approve(req: ApprovalRequest):
    try:
        approval_payload: Dict[str, Any] = {
            "type": "mcp_approval_response",
            "approval_request_id": req.approval_request_id,
            "approve": req.approve,
        }
        if not req.approve and req.reason:
            approval_payload["reason"] = req.reason

        response = client.responses.create(
            model=STACK_MODEL,
            instructions=SYSTEM_INSTRUCTIONS,
            previous_response_id=req.previous_response_id,
            input=[approval_payload],
            tools=MCP_TOOLS,
            store=True,
        )
        return format_adaption_response(response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))