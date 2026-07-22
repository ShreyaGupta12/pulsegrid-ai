from app.services.ai_service import ai_service

from .prompts import ROUTER_PROMPT


class SupervisorRouter:

    def route(self, query: str):

        prompt = f"""
{ROUTER_PROMPT}

User Query:

{query}
"""

        response = ai_service.generate_json(prompt)

        return response.get("agent", "inventory")


router = SupervisorRouter()
