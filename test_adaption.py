import os
from adaption import Adaption
from dotenv import load_dotenv

load_dotenv()
client = Adaption(api_key=os.getenv("ADAPTION_API_KEY", "").strip())

MCP_TOOLS = [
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
]

print("DataPilot Terminal Chat Ready! (Type 'exit' to quit)\n")
prev_id = None

while True:
    user_q = input("You: ").strip()
    if not user_q:
        continue
    if user_q.lower() in {"exit", "quit"}:
        break

    print("DataPilot is querying...")
    response = client.responses.create(
        model="stack/qwen3-5-397b-2",
        instructions=(
            "You are DataPilot. Always call query_retail_analytics to answer database questions. "
            "Always put double quotes around column names with spaces, "
            'like "Store" and "Stock Status".'
        ),
        input=user_q,
        previous_response_id=prev_id,
        store=True,
        tools=MCP_TOOLS,
    )
    prev_id = response.id
    print(f"\nDataPilot:\n{response.output_text}\n" + "-" * 50)