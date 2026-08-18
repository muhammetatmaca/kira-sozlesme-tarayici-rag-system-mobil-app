# Source: teknikaltyapi.yaml → architecture.core_services.api_gateway, architecture.data_flow_analysis

from fastapi import APIRouter
from app.api.v1.endpoints import analyses, auth, contracts, legal_references, privacy

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(contracts.router)
api_router.include_router(analyses.router)
api_router.include_router(legal_references.router)
api_router.include_router(privacy.router)
