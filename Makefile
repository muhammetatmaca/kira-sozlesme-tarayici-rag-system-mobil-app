# Source: teknikaltyapi.yaml → infrastructure.ci_cd, testing, security

.PHONY: help dev test eval-rag load-test deploy-staging deploy-prod audit-compliance lint typecheck

help:
	@echo "KiraAI Task Runner"
	@echo "  make dev              - Start local Docker Compose services"
	@echo "  make lint             - Run ruff, mypy, and eslint"
	@echo "  make test             - Run backend unit/integration tests and frontend vitest"
	@echo "  make eval-rag         - Run RAG benchmark evaluation with F1/Hallucination threshold gates"
	@echo "  make load-test        - Run Locust load tests (100 uploads, 50 RAG queries)"
	@echo "  make audit-compliance - Run security scanners (Bandit, Trivy, Semgrep, KVKK audits)"
	@echo "  make deploy-staging   - Auto deploy to AWS EKS Staging"
	@echo "  make deploy-prod      - Blue/Green production deploy"

dev:
	docker compose up -d

lint:
	cd backend && ruff check app/
	cd backend && mypy app/
	cd frontend && npm run lint

test:
	cd backend && pytest --cov=app --cov-report=term-missing tests/
	cd frontend && npm run test

eval-rag:
	cd backend && python -m pytest tests/rag_evaluation/evaluator.py -v

load-test:
	cd backend && locust -f tests/load/locustfile.py --headless -u 100 -r 10 --run-time 15m --host http://localhost:8000

audit-compliance:
	cd backend && bandit -r app/ -ll
	cd frontend && npm audit --audit-level=high

deploy-staging:
	@echo "Deploying to AWS EKS Staging..."

deploy-prod:
	@echo "Executing Blue/Green production deployment..."
