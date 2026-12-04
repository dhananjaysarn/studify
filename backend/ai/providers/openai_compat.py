"""Any OpenAI-compatible chat endpoint.

 - Keyless free default: Pollinations (no signup).
 - Your own free key: Groq, OpenRouter (free models), Mistral, etc. via AI_COMPAT_URL / AI_COMPAT_KEY / AI_COMPAT_MODEL.
"""
import base64
import os

import requests

from .base import AIProvider


class OpenAICompatProvider(AIProvider):
    def __init__(self, name: str, url: str, key: str, model: str, timeout: int = 60):
        self.name, self.url, self.key, self.model, self.timeout = name, url, key, model, timeout

    def _post(self, content) -> str:
        headers = {"Content-Type": "application/json"}
        if self.key:
            headers["Authorization"] = f"Bearer {self.key}"
        try:
            r = requests.post(
                self.url, headers=headers, timeout=self.timeout,
                json={"model": self.model, "messages": [{"role": "user", "content": content}], "temperature": 0.4},
            )
            r.raise_for_status()
            text = r.json()["choices"][0]["message"]["content"]
        except (requests.RequestException, KeyError, IndexError, ValueError) as exc:
            raise ValueError(f"{self.name} unavailable: {exc}") from exc
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"{self.name} returned an empty answer.")
        return text.strip()

    def generate(self, prompt: str, previous_interaction_id: str = "") -> tuple[str, str]:
        return self._post(prompt), ""

    def generate_with_image(self, prompt: str, image: bytes, mime_type: str) -> str:
        data_url = f"data:{mime_type};base64,{base64.b64encode(image).decode()}"
        return self._post([{"type": "text", "text": prompt}, {"type": "image_url", "image_url": {"url": data_url}}])


def compat_from_env():
    url, key = os.getenv("AI_COMPAT_URL", "").strip(), os.getenv("AI_COMPAT_KEY", "").strip()
    if url and key:
        return OpenAICompatProvider("compat", url, key, os.getenv("AI_COMPAT_MODEL", "llama-3.3-70b-versatile").strip())
    return None


def free_keyless():
    return OpenAICompatProvider(
        "pollinations", os.getenv("AI_FREE_URL", "https://text.pollinations.ai/openai").strip(), "",
        os.getenv("AI_FREE_MODEL", "openai").strip(),
    )
