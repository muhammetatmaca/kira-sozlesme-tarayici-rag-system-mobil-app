# Source: teknikaltyapi.yaml → testing.integration_tests.focus ("upload→OCR→Analysis pipeline"), architecture.data_flow_analysis

import asyncio
import uuid
import pytest
from app.rag.generation import rag_engine
from app.rag.ingestion import ingestion_service
from app.schemas.contract import ContractClauseItem
from app.services.ocr_service import ocr_service


@pytest.mark.asyncio
async def test_full_rag_pipeline_execution() -> None:
    """Validates complete data flow: Raw Text → Ingestion/Segmentation → Hybrid Retrieval → LLM Analysis.
    Ref: architecture.data_flow_analysis (steps 1-4)
    """
    raw_contract = """
Madde 1 - Kiracı, taşınmazı sözleşme süresi sonunda derhal ve kayıtsız şartsız tahliye edeceğini peşinen kabul ve taahhüt eder.

Madde 2 - Kira bedeli her ayın 1. gününde peşin ödenecektir.
"""
    # 1. Segment Clauses
    clauses = ingestion_service.segment_clauses(raw_contract)
    assert len(clauses) == 2

    # 2. Local reference corpus for testing
    legal_corpus = [
        {
            "id": "tbk-352-uuid",
            "source_type": "tbk",
            "article_number": "352",
            "title": "Tahliye Taahhütnamesi",
            "content": "Kiracı kiralananın teslim edilmesinden sonra tahliye taahhüdünde bulunabilir.",
        },
        {
            "id": "tbk-313-uuid",
            "source_type": "tbk",
            "article_number": "313",
            "title": "Kira Ödeme Borcu",
            "content": "Kiracı kira bedelini ödemekle yükümlüdür.",
        },
    ]

    # 3. Analyze First Clause
    analysis_1, model_used, tokens = await rag_engine.analyze_clause(clauses[0], legal_corpus)
    assert analysis_1.clause_id == "1"
    assert 0 <= analysis_1.risk_score <= 100
    assert analysis_1.risk_level in ["safe", "warning", "critical"]
    assert isinstance(analysis_1.plain_language_explanation, str)
