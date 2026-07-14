import google.generativeai as genai

import json



from app.core.config import settings


class GeminiService:

    def __init__(self):

        genai.configure(
            api_key=settings.gemini_api_key
        )

        self.model = genai.GenerativeModel(
            "gemini-2.5-flash"
        )


    def generate_json(self, prompt: str):

        response = self.model.generate_content(
            prompt
        )

        text = response.text.strip()

        text = text.replace("```json", "")
        text = text.replace("```", "")
        text = text.strip()

        return json.loads(text)
