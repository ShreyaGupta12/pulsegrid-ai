from typing import Any

from pydantic import BaseModel, Field


class WorkflowState(BaseModel):
    """
    Shared state passed between all AI agents.
    """

    query: str

    context: dict[str, Any] = Field(default_factory=dict)

    memory: list[str] = Field(default_factory=list)

    results: dict[str, Any] = Field(default_factory=dict)

    metadata: dict[str, Any] = Field(default_factory=dict)
