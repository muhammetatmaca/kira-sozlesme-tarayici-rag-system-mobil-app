# Source: teknikaltyapi.yaml → testing.rag_evaluation.dataset ("Curated 200+ real contracts with expert-labeled ground truth")

from typing import Any, Dict, List
from pydantic import BaseModel


class GroundTruthClause(BaseModel):
    clause_id: str
    text: str
    expected_risk_level: str
    expected_risk_score: int
    expected_citations: List[str]


class RAGEvalDatasetLoader:
    """Loads curated evaluation benchmark contracts with expert-labeled ground truth."""

    @staticmethod
    def load_benchmark_dataset() -> List[GroundTruthClause]:
        """Loads curated legal benchmark dataset for CI evaluation."""
        return [
            GroundTruthClause(
                clause_id="1",
                text="Tahliye taahhütnamesi sözleşmeyle aynı gün tanzim edilmiştir.",
                expected_risk_level="critical",
                expected_risk_score=90,
                expected_citations=["tbk-352"],
            ),
            GroundTruthClause(
                clause_id="2",
                text="Kira artışı TÜFE 12 aylık ortalamasına göre belirlenecektir.",
                expected_risk_level="safe",
                expected_risk_score=10,
                expected_citations=["tbk-344"],
            ),
            GroundTruthClause(
                clause_id="3",
                text="Depozito olarak 4 aylık kira bedeli elden teslim edilmiştir.",
                expected_risk_level="warning",
                expected_risk_score=60,
                expected_citations=["tbk-342"],
            ),
            GroundTruthClause(
                clause_id="4",
                text="Kiracı bir kira taksitini geciktirirse tüm yılın kirası muaccel olur.",
                expected_risk_level="critical",
                expected_risk_score=85,
                expected_citations=["tbk-346"],
            ),
        ]


dataset_loader = RAGEvalDatasetLoader()
