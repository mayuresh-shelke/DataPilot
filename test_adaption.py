import os
from adaption import Adaption
from dotenv import load_dotenv

# 1. Load your ADAPTION_API_KEY from the .env file
load_dotenv()
client = Adaption(api_key=os.getenv("ADAPTION_API_KEY", "").strip())

# 2. Ask Adaption's AI a question and hand it your Render MCP tools
response = client.responses.create(
    model="qwen3.5-397b",
    instructions=(
        "You are DataPilot. Use your MCP tools to query PostgreSQL. "
        "Always put double quotes around column names with spaces, "
        'like "Store" and "Stock Status".'
    ),
    input="Find the top 5 stores with the most Out of Stock items in retail_inventory.",
    tools=[
        {
            "type": "mcp",
            "server_label": "analytics-postgres-mcp",
            "server_url": "https://datapilot-u9tb.onrender.com/sse",
        }
    ],
)

# 3. Print the final answer
print(response.output_text)