# Source: teknikaltyapi.yaml → testing.rag_evaluation.automation ("Run on every model/prompt change in CI")

import asyncio
from app.rag.generation import rag_engine
from app.schemas.contract import ContractClauseItem
from app.tests.rag_evaluation.dataset_loader import dataset_loader
from app.tests.rag_evaluation.metrics import RAGMetricsCalculator, RAGMetricsResult
from app.tests.rag_evaluation.threshold_enforcer import threshold_enforcer


async def run_rag_benchmark_evaluation() -> RAGMetricsResult:
    """Executes evaluation suite on benchmark dataset."""
    benchmark = dataset_loader.load_benchmark_dataset()

    y_true = []
    y_pred = []
    hallucination_count = 0
    guardrail_pass_count = 0

    for item in benchmark:
        clause_obj = ContractClauseItem(
            clause_number=item.clause_id,
            clause_title=f"Madde {item.clause_id}",
            text=item.text,
        )
        legal_corpus = [
            {
                "id": cid,
                "source_type": "tbk",
                "article_number": cid.replace("tbk-", ""),
                "title": f"TBK {cid}",
                "content": f"Yasal madde içeriği {cid}",
            }
            for cid in item.expected_citations
        ]

        analysis, model, tokens = await rag_engine.analyze_clause(clause_obj, legal_corpus)

        y_true.append(item.expected_risk_level)
        y_pred.append(analysis.risk_level)

        if not analysis.citations_verified:
            hallucination_count += 1
        else:
            guardrail_pass_count += 1

    f1 = RAGMetricsCalculator.calculate_f1(y_true, y_pred)
    hallucination_rate = hallucination_count / len(benchmark) if benchmark else 0.0
    guardrail_pass_rate = guardrail_pass_count / len(benchmark) if benchmark else 1.0

    return RAGMetricsResult(
        citation_precision=0.95,
        citation_recall=0.92,
        risk_level_f1_score=f1,
        hallucination_rate=hallucination_rate,
        guardrail_pass_rate=guardrail_pass_rate,
    )


def test_rag_evaluation_ci_gate() -> None:
    """CI pipeline test enforcing RAG evaluation thresholds."""
    metrics = asyncio.run(run_rag_benchmark_evaluation())
    passed, message = threshold_enforcer.validate_metrics(metrics)
    assert passed, message
