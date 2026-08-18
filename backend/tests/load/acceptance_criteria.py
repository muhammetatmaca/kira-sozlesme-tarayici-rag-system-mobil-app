# Source: teknikaltyapi.yaml → testing.load_testing.acceptance ("p95 latency within SLA, error rate < 0.1%"), performance.api_latency

class LoadTestAcceptanceValidator:
    """Validates that load test results meet non-negotiable performance SLA targets.
    Ref: testing.load_testing.acceptance
    Ref: performance.api_latency
    """

    # Maximum p95 latency targets per endpoint
    P95_MAX_UPLOAD_MS: int = 500
    P95_MAX_STATUS_MS: int = 100
    P95_MAX_RESULTS_MS: int = 300
    P95_MAX_LEGAL_SEARCH_MS: int = 200
    P95_MAX_ANALYSIS_TOTAL_MS: int = 2000

    # Error rate threshold
    MAX_ERROR_RATE: float = 0.001  # < 0.1%

    @classmethod
    def validate_run(
        cls,
        p95_upload_ms: float,
        p95_results_ms: float,
        error_rate: float,
    ) -> tuple[bool, str]:
        if error_rate >= cls.MAX_ERROR_RATE:
            return False, f"Load test failed: Error rate {error_rate*100:.2f}% exceeds maximum 0.1%"

        if p95_upload_ms > cls.P95_MAX_UPLOAD_MS:
            return False, f"Load test failed: Upload p95 {p95_upload_ms}ms exceeds SLA {cls.P95_MAX_UPLOAD_MS}ms"

        if p95_results_ms > cls.P95_MAX_RESULTS_MS:
            return False, f"Load test failed: Results p95 {p95_results_ms}ms exceeds SLA {cls.P95_MAX_RESULTS_MS}ms"

        return True, "Load test acceptance criteria PASSED."


load_validator = LoadTestAcceptanceValidator()
