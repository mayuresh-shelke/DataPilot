import os
from adaption import Adaption
from dotenv import load_dotenv

load_dotenv()
client = Adaption(api_key=os.getenv("ADAPTION_API_KEY", "").strip())

print("Querying PostgreSQL via Adaption...")
response = client.responses.create(
    model="qwen3.5-397b",
    instructions=(
        "You are DataPilot. Always call query_retail_analytics to answer database questions. "
        "Always put double quotes around column names with spaces, "
        'like "Store" and "Stock Status".'
    ),
    input="Run: SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog', 'information_schema');",
    tools=[
        {
            "type": "mcp",
            "server_label": "analytics-postgres-mcp",
            "server_url": "https://datapilot-u9tb.onrender.com/mcp",
            "require_approval": {
                "never": {
                    "tool_names": [
                        "query_retail_analytics",
                        "recall_agent_memory",
                        "save_agent_memory",
                    ]
                },
                "always": {
                    "tool_names": ["create_purchase_order"]
                },
            },
        }
    ],
)

print("OUTPUT TEXT:\n", response.output_text)