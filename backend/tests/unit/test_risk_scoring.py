# Source: teknikaltyapi.yaml → testing.unit_tests.focus ("Risk scoring logic"), database.tables.analyses.risk_score

import pytest
from app.schemas.clause_analysis import ClauseAnalysis, ContractAnalysisResult


def test_risk_score_boundaries() -> None:
    """Validates risk score calculation boundaries (0-100).
    Ref: database.tables.analyses.risk_score ("check: risk_score BETWEEN 0 AND 100")
    """
    # Valid clause analysis
    clause = ClauseAnalysis(
        clause_id="1",
        risk_level="safe",
        risk_score=0,
        plain_language_explanation="Hukuka uygun standart madde.",
        legal_references=["tbk-313"],
        suggested_revision=None,
        confidence=0.95,
        citations_verified=True,
    )
    assert 0 <= clause.risk_score <= 100

    # Upper boundary
    clause_critical = ClauseAnalysis(
        clause_id="2",
        risk_level="critical",
        risk_score=100,
        plain_language_explanation="Kanuna tamamen aykırı madde.",
        legal_references=["tbk-346"],
        suggested_revision="Madde çıkarılmalıdır.",
        confidence=0.99,
        citations_verified=True,
    )
    assert 0 <= clause_critical.risk_score <= 100

    # Aggregated calculation
    clauses = [clause, clause_critical]
    avg_score = int(sum(c.risk_score for c in clauses) / len(clauses))
    assert avg_score == 50
    assert 0 <= avg_score <= 100


def test_risk_score_invalid_range_raises_validation_error() -> None:
    """Validates that risk scores outside [0, 100] fail Pydantic validation."""
    with pytest.raises(Exception):
        ClauseAnalysis(
            clause_id="3",
            risk_level="critical",
            risk_score=150,  # Invalid: > 100
            plain_language_explanation="Invalid score",
            legal_references=[],
            confidence=0.5,
            citations_verified=False,
        )

    with pytest.raises(Exception):
        ClauseAnalysis(
            clause_id="4",
            risk_level="safe",
            risk_score=-5,  # Invalid: < 0
            plain_language_explanation="Invalid score",
            legal_references=[],
            confidence=0.5,
            citations_verified=False,
        )
