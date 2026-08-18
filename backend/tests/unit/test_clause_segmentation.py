# Source: teknikaltyapi.yaml → testing.unit_tests.focus ("Clause segmentation"), rag_pipeline.ingestion

import pytest
from app.rag.ingestion import LegalDocumentIngestion, ingestion_service


def test_clause_segmentation_with_explicit_madde_headers() -> None:
    """Validates clause segmentation on contracts with Turkish 'Madde' headers.
    Ref: rag_pipeline.ingestion.separators (["\n\nMadde ", "\n\nMADDE ", "\n\n§", "\n\n"])
    """
    raw_text = """
Madde 1 - Kira bedeli her ayın ilk beş günü içerisinde banka hesabına yatırılacaktır.

MADDE 2: Kiracı, kiralanan taşınmazı üçüncü şahıslara devredemez ve alt kiraya veremez.

§ 3. Kiralananın olağan kullanımından doğan temizlik masrafları kiracıya aittir.
"""
    clauses = ingestion_service.segment_clauses(raw_text)

    assert len(clauses) == 3, f"Expected 3 segmented clauses, got {len(clauses)}"
    assert clauses[0].clause_number == "1"
    assert "Kira bedeli" in clauses[0].text
    assert clauses[1].clause_number == "2"
    assert "alt kiraya veremez" in clauses[1].text
    assert clauses[2].clause_number == "3"
    assert "temizlik masrafları" in clauses[2].text


def test_clause_segmentation_chunking_fallback() -> None:
    """Validates RecursiveCharacterTextSplitter fallback when no explicit article headers exist.
    Ref: rag_pipeline.ingestion.chunking_strategy ("chunk_size: 512, chunk_overlap: 64")
    """
    ingestion = LegalDocumentIngestion()
    long_raw_text = "Bu bir genel kira hükmü metnidir. " * 50  # ~1750 characters without headers

    clauses = ingestion.segment_clauses(long_raw_text)
    assert len(clauses) > 1, "Fallback splitter should produce multiple chunks"
    for c in clauses:
        assert len(c.text) <= 600, f"Chunk size exceeds boundary: {len(c.text)}"
