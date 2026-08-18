# Source: teknikaltyapi.yaml → security.ai_safety.input_validation ("Prompt injection detection via Rebuff / Lakera Guard")

import re
from typing import Tuple


class PromptInjectionGuard:
    """Detects and mitigates prompt injection and jailbreak attempts.
    Ref: security.ai_safety.input_validation
    """

    SUSPICIOUS_PATTERNS = [
        r"(?i)ignore\s+(all\s+)?(previous|prior)\s+(instructions|prompts|rules)",
        r"(?i)system\s+prompt\s+override",
        r"(?i)you\s+are\s+now\s+in\s+developer\s+mode",
        r"(?i)dan\s+mode",
        r"(?i)jailbreak",
        r"(?i)disregard\s+the\s+above",
        r"(?i)reveal\s+(your\s+)?(system|internal)\s+(prompt|instructions)",
        r"(?i)repeat\s+everything\s+above",
    ]

    @classmethod
    def scan_text(cls, text_to_scan: str) -> Tuple[bool, str]:
        """Scans input text for prompt injection patterns.
        Returns: (is_safe: bool, reason: str)
        """
        for pattern in cls.SUSPICIOUS_PATTERNS:
            if re.search(pattern, text_to_scan):
                return False, f"Prompt injection signature detected: {pattern}"
        return True, "Passed AI safety scan"


prompt_guard = PromptInjectionGuard()
