import os

from .base import AIProvider


class GeminiProvider(AIProvider):
    """Google Gemini (free key from https://aistudio.google.com/apikey)."""

    name = "gemini"

    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key:
            raise ValueError("Gemini key not set.")
        from google import genai

        self.client = genai.Client(api_key=api_key)
        configured = os.getenv("AI_MODEL", "").strip()
        # Try the configured model first, then widely available free-tier models.
        self.models = [m for m in dict.fromkeys([configured, "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]) if m]

    def _call(self, contents) -> str:
        last = None
        for model in self.models:
            try:
                response = self.client.models.generate_content(model=model, contents=contents)
                text = getattr(response, "text", None)
                if isinstance(text, str) and text.strip():
                    return text.strip()
            except Exception as exc:  # noqa: BLE001 - try the next model
                last = exc
        raise ValueError(f"Gemini unavailable: {last}")

    def generate(self, prompt: str, previous_interaction_id: str = "") -> tuple[str, str]:
        return self._call(prompt), ""

    def generate_with_image(self, prompt: str, image: bytes, mime_type: str) -> str:
        from google.genai import types

        return self._call([types.Part.from_bytes(data=image, mime_type=mime_type), prompt])
