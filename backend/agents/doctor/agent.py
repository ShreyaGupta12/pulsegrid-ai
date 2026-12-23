from agents.base.agent import BaseAgent
from agents.base.state import WorkflowState
from agents.base.types import AgentResult

class DoctorAgent(BaseAgent):

    name = "doctors"

    async def execute(self, state: WorkflowState):
        count = state.context.get("summary", {}).get("active_doctors", 0)
        response = {"doctors_present_today": count}
        summary = (
            f"{count} doctor attendance record(s) show present or late status today."
            if count
            else "No present doctor attendance records are available for today."
        )
        summary, provider = await self.grounded_summary(
            state.query, response, summary
        )

        return AgentResult(
            agent=self.name,
            summary=summary,
            confidence=1.0,
            data={**response, "summary_source": provider},
        )


doctor_agent = DoctorAgent()