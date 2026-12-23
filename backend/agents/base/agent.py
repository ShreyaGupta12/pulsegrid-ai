from abc import ABC, abstractmethod
import asyncio
import json
import logging
import re
from typing import Any

from google.genai.errors import APIError

from agents.base.state import WorkflowState
from agents.base.types import AgentResult
from app.services.ai_service import AIUnavailableError, ai_service

logger = logging.getLogger(__name__)


class BaseAgent(ABC):
    """
    Base class for all PulseGrid AI agents.
    """

    name: str

    async def grounded_summary(
        self,
        query: str,
        facts: dict[str, Any],
        fallback: str,
    ) -> tuple[str, str]:
        facts_json = json.dumps(facts, default=str, ensure_ascii=True)
        try:
            result = await asyncio.to_thread(
                ai_service.generate_json,
                (
                    "Summarize the supplied healthcare operations records for the "
                    "user's question. Use only the provided facts. Do not infer "
                    "demand, recommend treatment, invent metrics, or claim an "
                    "action was taken. Return JSON with one string field named "
                    "'summary'. Avoid numeric claims unless exactly supported by "
                    f"the records.\nQuestion: {query}\nRecords: {facts_json}"
                ),
            )
        except (AIUnavailableError, APIError, TimeoutError, OSError) as error:
            logger.warning(
                "Grounded Gemini response unavailable (%s).",
                type(error).__name__,
            )
            return fallback, "rules"

        text = result.get("summary")
        if not isinstance(text, str) or not text.strip():
            return fallback, "rules"
        allowed_numbers = set(re.findall(r"\d+(?:\.\d+)?", facts_json))
        response_numbers = set(re.findall(r"\d+(?:\.\d+)?", text))
        if not response_numbers.issubset(allowed_numbers):
            logger.warning("Gemini response contained unsupported numeric claims.")
            return fallback, "rules"
        return text.strip(), "gemini"

    @abstractmethod
    async def execute(
        self,
        state: WorkflowState,
    ) -> AgentResult:
        """
        Execute agent logic.
        """
        ...
