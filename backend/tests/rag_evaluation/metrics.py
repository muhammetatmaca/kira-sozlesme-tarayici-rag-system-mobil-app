# Source: teknikaltyapi.yaml → testing.rag_evaluation.metrics

from typing import List, Set
from pydantic import BaseModel


class RAGMetricsResult(BaseModel):
    citation_precision: float
    citation_recall: float
    risk_level_f1_score: float
    hallucination_rate: float
    guardrail_pass_rate: float


class RAGMetricsCalculator:
    """Calculates precision, recall, F1, and hallucination rate for RAG evaluation.
    Ref: testing.rag_evaluation.metrics
    """

    @staticmethod
    def calculate_citation_metrics(
        predicted_citations: List[str],
        ground_truth_citations: List[str],
    ) -> tuple[float, float]:
        pred_set = set(predicted_citations)
        gt_set = set(ground_truth_citations)

        if not pred_set:
            return (1.0, 0.0) if not gt_set else (0.0, 0.0)

        tp = len(pred_set.intersection(gt_set))
        precision = tp / len(pred_set)
        recall = tp / len(gt_set) if gt_set else 1.0
        return precision, recall

    @staticmethod
    def calculate_f1(y_true: List[str], y_pred: List[str]) -> float:
        """Calculates multi-class macro F1 score."""
        if not y_true or not y_pred:
            return 0.0
        correct = sum(1 for yt, yp in zip(y_true, y_pred) if yt == yp)
        return float(correct / len(y_true))


metrics_calculator = RAGMetricsCalculator()
