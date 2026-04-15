"""Uses Claude to generate a structured execution plan from a user message."""
import json
import logging
from anthropic import AsyncAnthropic
from config import settings

logger = logging.getLogger(__name__)

client = AsyncAnthropic(api_key=settings.anthropic_api_key)

AVAILABLE_TOOLS = [
    "gmail_tool",
    "sheets_tool",
    "calendar_tool",
    "linkedin_tool",
    "instagram_tool",
    "facebook_tool",
    "whatsapp_tool",
]

SYSTEM_PROMPT = """You are a social media marketing AI agent. Given a user's request, produce a concise JSON execution plan.

Available tools:
- gmail_tool: Send or draft emails via Gmail
- sheets_tool: Read/write Google Sheets data
- calendar_tool: Create/update Google Calendar events
- linkedin_tool: Publish posts to LinkedIn
- instagram_tool: Publish posts to Instagram Business
- facebook_tool: Publish posts to a Facebook Page
- whatsapp_tool: Send WhatsApp messages back to the user

Return ONLY a valid JSON object with this exact shape (no markdown, no explanation):
{
  "title": "Short task title (max 80 chars)",
  "steps": [
    {
      "step_number": 1,
      "description": "Human-readable description of what this step does",
      "tool_name": "one_of_the_available_tools",
      "tool_input": {
        "key": "value"
      }
    }
  ]
}

Rules:
- Maximum 8 steps
- Each step must use exactly one tool from the available tools list
- tool_input must contain all parameters needed by the tool
- Keep descriptions concise and user-friendly (shown in approval UI)
- If the request is ambiguous, make reasonable assumptions
"""


async def generate_plan(user_message: str, connected_platforms: list[str]) -> dict:
    """Call Claude to generate an execution plan. Returns parsed dict."""
    platform_context = f"\nUser has these platforms connected: {', '.join(connected_platforms) or 'none'}."

    response = await client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=2048,
        system=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"Request: {user_message}{platform_context}",
            }
        ],
    )

    raw = response.content[0].text.strip()
    # Strip any accidental markdown fences
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()

    plan = json.loads(raw)
    logger.info("Plan generated: %s steps", len(plan.get("steps", [])))
    return plan
