"""Base class for all agent tools."""
from abc import ABC, abstractmethod


class BaseTool(ABC):
    """Each tool receives the user_id and their connected OAuth accounts."""

    def __init__(self, user_id: str, accounts: dict):
        self.user_id = user_id
        self.accounts = accounts

    def get_account(self, platform: str) -> dict:
        account = self.accounts.get(platform)
        if not account:
            raise ValueError(
                f"Platform '{platform}' is not connected. "
                "Please connect it in the Integrations dashboard."
            )
        return account

    @abstractmethod
    async def run(self, tool_input: dict) -> dict:
        """Execute the tool with given inputs. Returns a result dict."""
