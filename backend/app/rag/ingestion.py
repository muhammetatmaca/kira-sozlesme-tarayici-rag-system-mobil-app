# Source: teknikaltyapi.yaml → rag_pipeline.ingestion, architecture.data_flow_analysis.step_2_ocr_async
# Ref: teknikaltyapi.yaml → rag_pipeline.ingestion ("chunking_strategy", "separators")

import logging
import re
from typing import Any, Dict, List, Optional
from pydantic import BaseModel
try:
    from langchain.text_splitter import RecursiveCharacterTextSplitter
except ImportError:
    class RecursiveCharacterTextSplitter:  # type: ignore
        def __init__(self, chunk_size: int = 512, chunk_overlap: int = 64, separators: Optional[List[str]] = None) -> None:
            self.chunk_size = chunk_size
            self.chunk_overlap = chunk_overlap

        def split_text(self, text: str) -> List[str]:
            if not text:
                return []
            chunks = []
            start = 0
            while start < len(text):
                end = start + self.chunk_size
                chunks.append(text[start:end])
                start += self.chunk_size - self.chunk_overlap
            return chunks
from app.schemas.contract import ContractClauseItem

logger = logging.getLogger(__name__)


class ExtractedClauseMetadata(BaseModel):
    """Metadata fields extracted per clause.
    Ref: rag_pipeline.ingestion.metadata_extraction.fields
    """
    clause_number: Optional[str] = None
    clause_title: Optional[str] = None
    contract_section: Optional[str] = None
    parties_mentioned: Optional[List[str]] = None


class LegalDocumentIngestion:
    """Legal-aware document chunking and clause segmentation.
    Ref: rag_pipeline.ingestion
    """

    def __init__(self) -> None:
        # Ref: rag_pipeline.ingestion.chunking_strategy
        # separators: ["\n\nMadde ", "\n\nMADDE ", "\n\n§", "\n\n"]
        # chunk_size: 512, chunk_overlap: 64
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=512,
            chunk_overlap=64,
            separators=["\n\nMadde ", "\n\nMADDE ", "\n\n§", "\n\n", "\n", " "],
        )

    def segment_clauses(self, full_text: str) -> List[ContractClauseItem]:
        """Segments raw contract text into structured clauses using regex & NLP boundaries.
        Ref: architecture.data_flow_analysis.step_2_ocr_async ("Surya OCR → Text cleanup → Clause segmentation")
        """
        if not full_text or not full_text.strip():
            return []

        # Turkish legal contract clause header pattern:
        # Captures "Madde 1", "MADDE 2:", "1.", "§ 3", "ÖZEL ŞARTLAR: 1"
        pattern = r"(?:^|\n+)(?:(?:Madde|MADDE|madde)\s*(\d+|[IVXLCDM]+)[\s.:\-–]+|§\s*(\d+)[\s.:\-–]+|(\d{1,2})[\.\-\)]\s+)"
        
        matches = list(re.finditer(pattern, full_text))
        clauses: List[ContractClauseItem] = []

        if not matches:
            logger.warning("No explicit clause patterns found in text. Treating text with fallback splitter.")
            chunks = self.splitter.split_text(full_text)
            if not chunks:
                chunks = [full_text.strip()]
            for idx, chunk in enumerate(chunks, start=1):
                clauses.append(
                    ContractClauseItem(
                        clause_number=str(idx),
                        clause_title=f"Bölüm {idx}",
                        contract_section="Genel Hükümler",
                        parties_mentioned=[],
                        text=chunk.strip(),
                    )
                )
            return clauses

        for i, match in enumerate(matches):
            start = match.start()
            end = matches[i + 1].start() if i + 1 < len(matches) else len(full_text)
            raw_clause = full_text[start:end].strip()

            clause_num = match.group(1) or match.group(2) or match.group(3) or str(i + 1)
            
            # Extract title if present in first line
            lines = raw_clause.split("\n")
            first_line = lines[0].strip()
            title = first_line[:100] if len(first_line) > 0 else f"Madde {clause_num}"

            clauses.append(
                ContractClauseItem(
                    clause_number=clause_num,
                    clause_title=title,
                    contract_section="Sözleşme Maddesi",
                    parties_mentioned=[],
                    text=raw_clause,
                )
            )

        logger.info("Successfully segmented text into %d contract clauses.", len(clauses))
        return clauses


ingestion_service = LegalDocumentIngestion()
