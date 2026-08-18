# Source: teknikaltyapi.yaml → testing.integration_tests.focus ("PDF generation"), architecture.data_flow_analysis.step_4_notification.pdf_generation

import pytest
from app.services.pdf_service import pdf_generator


def test_pdf_report_binary_generation() -> None:
    """Validates PDF report compilation from analysis results.
    Ref: architecture.data_flow_analysis.step_4_notification.pdf_generation ("WeasyPrint / ReportLab async task")
    """
    mock_clauses = [
        {
            "clause_id": "1",
            "risk_level": "safe",
            "risk_score": 10,
            "plain_language_explanation": "Standart kira ödeme vadesi.",
            "suggested_revision": None,
        },
        {
            "clause_id": "2",
            "risk_level": "critical",
            "risk_score": 85,
            "plain_language_explanation": "Geçersiz tahliye taahhüdü şartı.",
            "suggested_revision": "Sözleşmeden çıkarılmalıdır.",
        },
    ]

    pdf_bytes = pdf_generator.generate_pdf_report(
        risk_score=75,
        risk_level="critical",
        clauses=mock_clauses,
    )

    assert isinstance(pdf_bytes, bytes)
    assert len(pdf_bytes) > 100
    assert pdf_bytes.startswith(b"%PDF-"), "Generated file must have valid PDF magic bytes header"
