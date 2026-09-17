from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Any

from ml_service.api.schemas.segmentation import SegmentationRequest, SegmentationResponse
from ml_service.core.services.segmentation_service import SegmentationService
from ml_service.infra.database import get_db

router = APIRouter()

@router.post("/predict", response_model=SegmentationResponse)
def predict_segment(
    request: SegmentationRequest, 
    db: Session = Depends(get_db)
) -> Any:
    """
    Recibe la data de clientes desde Laravel, 
    ejecuta el modelo de segmentación y retorna los clientes agrupados.
    """
    service = SegmentationService(db=db)
    try:
        response = service.process_segmentation(request)
        return response
    except Exception as e:
        # In a real app, you might want to log this properly and return a cleaner error message
        raise HTTPException(status_code=500, detail=f"Error processing segmentation: {str(e)}")
