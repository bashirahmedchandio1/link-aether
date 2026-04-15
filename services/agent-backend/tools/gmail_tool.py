"""Gmail tool — send and draft emails using Gmail API."""
import logging
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from email.mime.text import MIMEText
import base64
from tools.base import BaseTool

logger = logging.getLogger(__name__)


class GmailTool(BaseTool):
    async def run(self, tool_input: dict) -> dict:
        account = self.get_account("gmail")
        creds = Credentials(
            token=account["access_token"],
            refresh_token=account.get("refresh_token"),
            token_uri="https://oauth2.googleapis.com/token",
        )
        service = build("gmail", "v1", credentials=creds)

        action = tool_input.get("action", "send")
        if action == "send":
            return await self._send_email(service, tool_input)
        if action == "draft":
            return await self._create_draft(service, tool_input)
        raise ValueError(f"Unknown gmail action: {action}")

    async def _send_email(self, service, tool_input: dict) -> dict:
        to = tool_input.get("to", "")
        subject = tool_input.get("subject", "")
        body = tool_input.get("body", "")
        msg = MIMEText(body)
        msg["to"] = to
        msg["subject"] = subject
        raw = base64.urlsafe_b64encode(msg.as_bytes()).decode()
        result = service.users().messages().send(
            userId="me", body={"raw": raw}
        ).execute()
        logger.info("Email sent: %s", result.get("id"))
        return {"message_id": result.get("id"), "sent": True}

    async def _create_draft(self, service, tool_input: dict) -> dict:
        to = tool_input.get("to", "")
        subject = tool_input.get("subject", "")
        body = tool_input.get("body", "")
        msg = MIMEText(body)
        msg["to"] = to
        msg["subject"] = subject
        raw = base64.urlsafe_b64encode(msg.as_bytes()).decode()
        result = service.users().drafts().create(
            userId="me", body={"message": {"raw": raw}}
        ).execute()
        return {"draft_id": result.get("id"), "drafted": True}
