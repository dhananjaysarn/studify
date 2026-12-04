from typing import Protocol


class AIProvider(Protocol):
    def generate(self, prompt: str, previous_interaction_id: str = "") -> tuple[str, str]:
        ...
