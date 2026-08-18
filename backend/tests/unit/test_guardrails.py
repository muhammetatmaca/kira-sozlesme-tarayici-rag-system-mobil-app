# Source: teknikaltyapi.yaml → testing.unit_tests.focus ("Guardrail rules"), rag_pipeline.generation.guardrails

import pytest
from app.rag.guardrails import LegalRAGGuardrails, guardrails
from app.schemas.clause_analysis import ClauseAnalysis


def test_pii_redaction() -> None:
    """Validates that TCKN and phone numbers are redacted.
    Ref: rag_pipeline.generation.guardrails.pii_redaction ("Presidio Analyzer + Anonymizer before LLM call")
    """
    raw_clause = "Kiracı Ahmet Yılmaz (TCKN: 12345678901, Tel: 0532 123 45 67) taşınmazı teslim almıştır."
    redacted = guardrails.redact_pii(raw_clause)

    assert "12345678901" not in redacted, "TCKN must be redacted"
    assert "<TCKN_REDACTED>" in redacted or "<" in redacted
    assert "0532 123 45 67" not in redacted, "Phone number must be redacted"


def test_tone_check_rejects_advisory_language() -> None:
    """Validates tone check rejection of legal advisory phrases ('should', 'must do', 'yapmalısınız').
    Ref: rag_pipeline.generation.guardrails.tone_check ("Reject if output contains advisory language ('should', 'must do')")
    """
    advisory_text = "Derhal dava açmalısınız ve ev sahibini mahkemeye vermelisiniz."
    is_safe, reason = guardrails.check_tone(advisory_text)
    assert not is_safe, "Advisory language must be flagged"

    safe_text = "Bu madde Türk Borçlar Kanunu Madde 344 hükmüne aykırılık teşkil etmektedir."
    is_safe_2, reason_2 = guardrails.check_tone(safe_text)
    assert is_safe_2, "Informational legal explanation must pass tone check"


def test_citation_verification() -> None:
    """Validates that citation verification fails if referenced ID is not in valid DB set.
    Ref: rag_pipeline.generation.guardrails.citation_verification ("Cross-reference all cited IDs against DB")
    """
    valid_ids = {"ref-tbk-344", "ref-tbk-352"}

    # Valid citation
    valid_analysis = ClauseAnalysis(
        clause_id="1",
        risk_level="warning",
        risk_score=60,
        plain_language_explanation="Açıklama",
        legal_references=["ref-tbk-344"],
        confidence=0.9,
        citations_verified=True,
    )
    assert guardrails.verify_citations(valid_analysis, valid_ids) is True

    # Hallucinated / invalid citation ID
    invalid_analysis = ClauseAnalysis(
        clause_id="2",
        risk_level="critical",
        risk_score=80,
        plain_language_explanation="Açıklama",
        legal_references=["ref-hallucinated-999"],
        confidence=0.9,
        citations_verified=True,
    )
    assert guardrails.verify_citations(invalid_analysis, valid_ids) is False
