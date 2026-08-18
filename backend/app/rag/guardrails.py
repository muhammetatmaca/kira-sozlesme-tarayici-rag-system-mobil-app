# Source: teknikaltyapi.yaml → rag_pipeline.generation.guardrails, rag_pipeline.retrieval.citation_grounding

import re
from typing import List, Set, Tuple
try:
    from presidio_analyzer import AnalyzerEngine
    from presidio_anonymizer import AnonymizerEngine
except ImportError:
    AnalyzerEngine = None  # type: ignore
    AnonymizerEngine = None  # type: ignore
from app.schemas.clause_analysis import ClauseAnalysis


class LegalRAGGuardrails:
    """Deterministic guardrails for PII redaction, tone compliance, and citation grounding.
    Ref: rag_pipeline.generation.guardrails
    """

    def __init__(self) -> None:
        # PII Redaction Engine (Ref: rag_pipeline.generation.guardrails.pii_redaction)
        try:
            self.analyzer = AnalyzerEngine()
            self.anonymizer = AnonymizerEngine()
        except Exception:
            self.analyzer = None
            self.anonymizer = None

        # Advisory language regex patterns in Turkish and English
        # Ref: rag_pipeline.generation.guardrails.tone_check ("Reject if output contains advisory language ('should', 'must do')")
        self.advisory_patterns = [
            r"(?i)\byapmalısınız\b",
            r"(?i)\betmelisiniz\b",
            r"(?i)\btavsiye\s+ederim\b",
            r"(?i)\btavsiye\s+ediyoruz\b",
            r"(?i)\böneririm\b",
            r"(?i)\bdava\s+açmalısınız\b",
            r"(?i)\bavukata\s+başvurmalısınız\b",
            r"(?i)\byou\s+should\b",
            r"(?i)\byou\s+must\s+do\b",
            r"(?i)\bwe\s+advise\b",
        ]

    def redact_pii(self, text: str) -> str:
        """Anonymizes PII (TCKN, phone, names, emails) before LLM call."""
        # 1. Regex pattern redactions for Turkish specific identifiers (TCKN, Phone)
        # TCKN (11 digits)
        text = re.sub(r"\b[1-9]\d{10}\b", "<TCKN_REDACTED>", text)
        # TR Phone (+90 5XX ...)
        text = re.sub(r"(\+90|0)?\s*5\d{2}\s*\d{3}\s*\d{2}\s*\d{2}", "<PHONE_REDACTED>", text)

        # 2. Presidio Analyzer & Anonymizer
        if self.analyzer and self.anonymizer:
            try:
                results = self.analyzer.analyze(text=text, language="tr")
                if not results:
                    results = self.analyzer.analyze(text=text, language="en")
                anonymized = self.anonymizer.anonymize(text=text, analyzer_results=results)
                return anonymized.text
            except Exception:
                pass
        return text

    def check_tone(self, explanation: str) -> Tuple[bool, str]:
        """Validates that explanation does NOT contain forbidden advisory language.
        Ref: rag_pipeline.generation.guardrails.tone_check
        """
        for pattern in self.advisory_patterns:
            if re.search(pattern, explanation):
                return False, f"Advisory language detected matching '{pattern}'"
        return True, "Tone check passed"

    def verify_citations(
        self,
        analysis: ClauseAnalysis,
        valid_reference_ids: Set[str],
    ) -> bool:
        """Verifies that all cited legal reference IDs exist in the database.
        Ref: rag_pipeline.generation.guardrails.citation_verification
        Ref: rag_pipeline.retrieval.citation_grounding
        """
        if not analysis.legal_references:
            return True
        for ref_id in analysis.legal_references:
            if ref_id not in valid_reference_ids:
                return False
        return True

    def enforce_length(self, text: str, max_chars: int = 2000) -> str:
        """Truncates text exceeding safe length threshold.
        Ref: rag_pipeline.generation.guardrails.max_length_enforcement
        """
        if len(text) > max_chars:
            return text[:max_chars] + "..."
        return text


guardrails = LegalRAGGuardrails()
