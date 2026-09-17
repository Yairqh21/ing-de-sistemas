from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ml_service.core.services.prediction_service import (
    PredictionService,
    PredictionRequest,
    PredictionResponse,
)
from ml_service.infra.database import get_db

router = APIRouter()


@router.post("/score", response_model=List[PredictionResponse])
def predict_conversion(
    request: PredictionRequest,
    db: Session = Depends(get_db),
):
    """
    Predice la probabilidad de conversión para una lista de clientes.

    Retorna una probabilidad (0.0–1.0) y si el cliente va a convertir
    según el umbral del 50%.
    """
    service = PredictionService(db=db)
    try:
        return service.predict_conversion(request)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/model-info")
def get_model_info(db: Session = Depends(get_db)):
    """
    Retorna información del modelo actualmente cargado:
    nombre del algoritmo, métricas de entrenamiento y path del archivo.
    """
    service = PredictionService(db=db)
    return service.get_model_info()
