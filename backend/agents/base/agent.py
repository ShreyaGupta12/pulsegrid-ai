from abc import ABC, abstractmethod

from agents.base.state import WorkflowState
from agents.base.types import AgentResult


class BaseAgent(ABC):
    """
    Base class for all PulseGrid AI agents.
    """

    name: str

    @abstractmethod
    async def execute(
        self,
        state: WorkflowState,
    ) -> AgentResult:
        """
        Execute agent logic.
        """
        ...
