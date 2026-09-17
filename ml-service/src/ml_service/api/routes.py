from fastapi import APIRouter
from ml_service.api.endpoints import health, segmentation, prediction, text_optimization, training

api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(segmentation.router, prefix="/segmentation", tags=["segmentation"])
api_router.include_router(prediction.router, prefix="/prediction", tags=["prediction"])
api_router.include_router(text_optimization.router, prefix="/text-optimization", tags=["text-optimization"])
api_router.include_router(training.router, prefix="/training", tags=["training"])
