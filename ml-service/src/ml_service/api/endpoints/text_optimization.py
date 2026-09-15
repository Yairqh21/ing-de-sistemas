from fastapi import APIRouter, HTTPException
from ml_service.core.services.content_service import ContentService, ContentOptimizationRequest

router = APIRouter()

@router.post("/generate")
async def generate_text(request: ContentOptimizationRequest):
    """
    Genera o mejora un texto de campaña publicitaria basado en la descripción del segmento objetivo.
    """
    service = ContentService()
    try:
        optimized = await service.generate_campaign_text(request)
        return optimized
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
