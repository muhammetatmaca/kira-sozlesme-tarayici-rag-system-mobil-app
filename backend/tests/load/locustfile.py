# Source: teknikaltyapi.yaml → testing.load_testing.scenarios ("100 concurrent uploads, 50 concurrent RAG queries, Mixed workload sustained 15min")

import io
from locust import HttpUser, between, task


class KiraAILoadUser(HttpUser):
    """Load test scenarios for KiraAI API gateway.
    Ref: testing.load_testing
    """
    wait_time = between(1, 3)

    def on_start(self) -> None:
        # Obtain auth token
        resp = self.client.post(
            "/api/v1/auth/token",
            json={"email": "loadtest@kiraai.com", "subscription_tier": "pro"},
        )
        if resp.status_code == 200:
            token = resp.json().get("access_token")
            self.client.headers = {"Authorization": f"Bearer {token}"}

    @task(3)
    def scenario_upload_contract(self) -> None:
        """Scenario: 100 concurrent uploads."""
        dummy_pdf = b"%PDF-1.4 Mock contract binary for load testing..."
        files = {"file": ("test_contract.pdf", io.BytesIO(dummy_pdf), "application/pdf")}
        self.client.post("/api/v1/contracts/upload", files=files)

    @task(5)
    def scenario_rag_query(self) -> None:
        """Scenario: 50 concurrent RAG queries."""
        self.client.get("/api/v1/legal-references/search?q=tahliye+taahhütnamesi")

    @task(4)
    def scenario_get_analysis_results(self) -> None:
        """Scenario: Retrieve analysis results."""
        self.client.get("/api/v1/analyses/demo-id")
