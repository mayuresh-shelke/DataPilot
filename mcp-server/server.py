import os
from fastmcp import FastMCP
from sqlalchemy import create_engine, text

mcp = FastMCP("RetailOpsMCP")

# Railway injects DATABASE_URL automatically when we link Postgres-sWi4
DB_URL = os.environ.get("DATABASE_URL", "").replace("postgres://", "postgresql+psycopg2://").replace("postgresql://", "postgresql+psycopg2://")
engine = create_engine(DB_URL)

@mcp.tool()
def query_retail_analytics(sql_query: str) -> str:
    """
    [ANALYTICS] Run a read-only SELECT query on retail_inventory, retail_sales, purchase_orders, or agent_memory.
    Always double-quote column names with spaces, e.g. SELECT "Store", SUM("Qty on hand") FROM retail_inventory GROUP BY "Store" LIMIT 10;
    """
    cleaned = sql_query.strip()
    if not cleaned.upper().startswith("SELECT"):
        return "Error: Only read-only SELECT queries are permitted in query_retail_analytics."
    with engine.connect() as conn:
        result = conn.execute(text(cleaned))
        rows = [dict(row._mapping) for row in result.fetchmany(50)]
    return str(rows) if rows else "Query returned 0 rows."

@mcp.tool()
def create_purchase_order(sku: str, store_id: str, order_qty: int) -> str:
    """
    [LOGISTICS] Create an approved restock purchase order for a Product No (sku) and Store.
    Requires explicit human approval in TrueForge before execution.
    """
    with engine.begin() as conn:
        res = conn.execute(
            text("INSERT INTO purchase_orders (sku, store_id, order_qty, status) VALUES (:sku, :store, :qty, 'APPROVED') RETURNING po_id"),
            {"sku": sku, "store": store_id, "qty": order_qty}
        )
        po_id = res.scalar()
    return f"Purchase Order #{po_id} APPROVED and logged for Product '{sku}' at Store '{store_id}' (Qty: {order_qty})."

@mcp.tool()
def save_agent_memory(rule_category: str, learned_rule: str) -> str:
    """
    [MEMORY] Persist an operational rule, threshold, or user preference into long-term PostgreSQL memory.
    """
    with engine.begin() as conn:
        conn.execute(
            text("INSERT INTO agent_memory (rule_category, learned_rule) VALUES (:cat, :rule)"),
            {"cat": rule_category, "rule": learned_rule}
        )
    return f"Saved to long-term memory under [{rule_category}]: {learned_rule}"

@mcp.tool()
def recall_agent_memory() -> str:
    """
    [MEMORY] Retrieve all stored operational rules, thresholds, and learned preferences from PostgreSQL.
    """
    with engine.connect() as conn:
        rows = [dict(r._mapping) for r in conn.execute(text("SELECT rule_category, learned_rule, created_at FROM agent_memory ORDER BY memory_id DESC LIMIT 25"))]
    return str(rows) if rows else "No saved memory rules yet."

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 10000))
    mcp.run(
        transport="streamable-http",
        host="0.0.0.0",
        port=port,
        path="/mcp",
    )