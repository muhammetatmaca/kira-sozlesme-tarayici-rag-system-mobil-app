# Source: teknikaltyapi.yaml → testing.rag_evaluation.threshold ("Block deploy if F1 < 0.85 or hallucination > 5%")

from app.tests.rag_evaluation.metrics import RAGMetricsResult


class RAGThresholdEnforcer:
    """Enforces deployment gate thresholds for RAG evaluation in CI/CD pipeline.
    Ref: testing.rag_evaluation.threshold
    """

    MIN_F1_SCORE: float = 0.85
    MAX_HALLUCINATION_RATE: float = 0.05  # 5%

    @classmethod
    def validate_metrics(cls, metrics: RAGMetricsResult) -> tuple[bool, str]:
        """Validates evaluation metrics against non-negotiable deployment thresholds."""
        if metrics.risk_level_f1_score < cls.MIN_F1_SCORE:
            return (
                False,
                f"Deployment blocked: Risk Level F1-score {metrics.risk_level_f1_score:.3f} is below minimum threshold of {cls.MIN_F1_SCORE}",
            )

        if metrics.hallucination_rate > cls.MAX_HALLUCINATION_RATE:
            return (
                False,
                f"Deployment blocked: Hallucination Rate {metrics.hallucination_rate:.3f} exceeds maximum threshold of {cls.MAX_HALLUCINATION_RATE}",
            )

        return True, "All RAG evaluation gate thresholds passed successfully."


threshold_enforcer = RAGThresholdEnforcer()
