import math
import os
import time
from typing import Any, Dict, List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from adaption import Adaption
from sqlalchemy import create_engine, text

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


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Agent execution error: {str(exc)}"},
        headers={"Access-Control-Allow-Origin": "*"},
    )


@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time"] = f"{time.perf_counter() - start:.2f}s"
    return response


# Guarantee CORS headers on every response (including errors & preflights)
@app.middleware("http")
async def ensure_cors_headers(request: Request, call_next):
    if request.method == "OPTIONS":
        return JSONResponse(
            content={},
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
                "Access-Control-Allow-Headers": "*",
            },
        )
    response = await call_next(request)
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "*"
    return response


# Safe optional PostgreSQL engine for read-only Datasets Explorer
_raw_db_url = os.environ.get("DATABASE_URL", "")
if _raw_db_url.startswith("postgres://"):
    _raw_db_url = _raw_db_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif _raw_db_url.startswith("postgresql://"):
    _raw_db_url = _raw_db_url.replace("postgresql://", "postgresql+psycopg2://", 1)

db_engine = create_engine(_raw_db_url, pool_pre_ping=True) if _raw_db_url else None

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
        "mcp_server": "https://datapilot-u9tb.onrender.com/mcp",
        "hitl_protected_tools": ["create_purchase_order", "save_agent_memory"],
        "database_connected": db_engine is not None,
    }


@app.get("/api/datasets")
def get_datasets(table: str = "retail_inventory", limit: int = 100):
    allowed_tables = {"retail_inventory", "retail_sales", "purchase_orders"}
    if table not in allowed_tables:
        raise HTTPException(status_code=400, detail="Invalid dataset table requested.")

    if db_engine is None:
        return {"table": table, "columns": [], "rows": []}

    safe_limit = max(1, min(limit, 250))
    try:
        with db_engine.connect() as conn:
            result = conn.execute(text(f"SELECT * FROM {table} LIMIT :lim"), {"lim": safe_limit})
            columns = list(result.keys())
            clean_rows = []
            for r in result.fetchall():
                row_dict = {}
                for k, v in dict(r._mapping).items():
                    if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
                        row_dict[k] = None
                    elif v is not None and not isinstance(v, (int, float, bool, str)):
                        row_dict[k] = str(v)
                    else:
                        row_dict[k] = v
                clean_rows.append(row_dict)
        return {"table": table, "columns": columns, "rows": clean_rows}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database read error: {str(e)}")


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