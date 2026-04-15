"""Google Sheets tool — read and write spreadsheet data."""
import logging
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from tools.base import BaseTool

logger = logging.getLogger(__name__)


class SheetsTool(BaseTool):
    async def run(self, tool_input: dict) -> dict:
        account = self.get_account("google_sheets")
        creds = Credentials(
            token=account["access_token"],
            refresh_token=account.get("refresh_token"),
            token_uri="https://oauth2.googleapis.com/token",
        )
        service = build("sheets", "v4", credentials=creds)

        action = tool_input.get("action", "read")
        spreadsheet_id = tool_input.get("spreadsheet_id", "")
        range_ = tool_input.get("range", "Sheet1!A1")

        if action == "read":
            result = (
                service.spreadsheets()
                .values()
                .get(spreadsheetId=spreadsheet_id, range=range_)
                .execute()
            )
            return {"values": result.get("values", []), "range": result.get("range")}

        if action == "append":
            values = tool_input.get("values", [])
            result = (
                service.spreadsheets()
                .values()
                .append(
                    spreadsheetId=spreadsheet_id,
                    range=range_,
                    valueInputOption="USER_ENTERED",
                    body={"values": values},
                )
                .execute()
            )
            return {"updated_range": result.get("updates", {}).get("updatedRange"), "appended": True}

        if action == "update":
            values = tool_input.get("values", [])
            result = (
                service.spreadsheets()
                .values()
                .update(
                    spreadsheetId=spreadsheet_id,
                    range=range_,
                    valueInputOption="USER_ENTERED",
                    body={"values": values},
                )
                .execute()
            )
            return {"updated_cells": result.get("updatedCells"), "updated": True}

        raise ValueError(f"Unknown sheets action: {action}")
