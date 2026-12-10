import os
from typing import Any, Dict, List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_origin_regex=r"https://.*\.(vercel\.app|netlify\.app|onrender\.com)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "DataPilot Backend",
        "model": STACK_MODEL,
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