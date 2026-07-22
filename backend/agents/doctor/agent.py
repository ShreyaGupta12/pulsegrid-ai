from agents.base.agent import BaseAgent
from agents.base.state import WorkflowState
from agents.base.types import AgentResult

from app.services.ai_service import ai_service
from prompts.doctors import SYSTEM_PROMPT


class DoctorAgent(BaseAgent):

    name = "doctors"

    async def execute(self, state: WorkflowState):

        prompt = f"""
{SYSTEM_PROMPT}

User request:

{state.query}
"""

        response = ai_service.generate_json(prompt)

        summary = response.get(
            "recommendation",
            "No recommendation",
        )

        return AgentResult(
            agent=self.name,
            summary=summary,
            confidence=response.get("confidence", 0.95),
            data=response,
        )


doctor_agent = DoctorAgent()