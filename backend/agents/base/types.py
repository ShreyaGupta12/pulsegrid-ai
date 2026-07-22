from typing import Any

from pydantic import BaseModel, Field


class AgentResult(BaseModel):
    """
    Standard response returned by every agent.
    """

    agent: str

    success: bool = True

    summary: str

    confidence: float = 0.0

    data: dict[str, Any] = Field(default_factory=dict)
