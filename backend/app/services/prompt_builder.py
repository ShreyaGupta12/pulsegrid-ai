import json


class PromptBuilder:
    @staticmethod
    def dashboard_prompt(
        context: dict,
    ) -> str:
        return f"""
You are an expert public healthcare operations analyst.

Analyze the following district healthcare data.

{json.dumps(context, indent=2)}

Return ONLY valid JSON in this exact format.

{{
  "summary": "...",
  "priority_level": "LOW | MEDIUM | HIGH",
  "key_risks": [
    "...",
    "..."
  ],
  "recommended_actions": [
    "...",
    "..."
  ],
  "resource_redistribution": [
    "...",
    "..."
  ],
  "forecast": "..."
}}

Do not return markdown.
Do not explain.
Return JSON only.
"""
