"""Google Calendar tool — create and update events."""
import logging
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from tools.base import BaseTool

logger = logging.getLogger(__name__)


class CalendarTool(BaseTool):
    async def run(self, tool_input: dict) -> dict:
        account = self.get_account("google_calendar")
        creds = Credentials(
            token=account["access_token"],
            refresh_token=account.get("refresh_token"),
            token_uri="https://oauth2.googleapis.com/token",
        )
        service = build("calendar", "v3", credentials=creds)

        action = tool_input.get("action", "create")
        calendar_id = tool_input.get("calendar_id", "primary")

        if action == "create":
            event_body = {
                "summary": tool_input.get("title", "New Event"),
                "description": tool_input.get("description", ""),
                "start": {
                    "dateTime": tool_input.get("start_time"),
                    "timeZone": tool_input.get("timezone", "UTC"),
                },
                "end": {
                    "dateTime": tool_input.get("end_time"),
                    "timeZone": tool_input.get("timezone", "UTC"),
                },
                "attendees": [
                    {"email": email}
                    for email in tool_input.get("attendees", [])
                ],
            }
            result = (
                service.events()
                .insert(calendarId=calendar_id, body=event_body)
                .execute()
            )
            logger.info("Calendar event created: %s", result.get("id"))
            return {
                "event_id": result.get("id"),
                "html_link": result.get("htmlLink"),
                "created": True,
            }

        if action == "list":
            result = (
                service.events()
                .list(
                    calendarId=calendar_id,
                    maxResults=tool_input.get("max_results", 10),
                    timeMin=tool_input.get("time_min"),
                    singleEvents=True,
                    orderBy="startTime",
                )
                .execute()
            )
            return {"events": result.get("items", [])}

        raise ValueError(f"Unknown calendar action: {action}")
