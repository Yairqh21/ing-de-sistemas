import logging
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, HTTPException

from ml_service.core.training.prediction_pipeline import (
    MODEL_NAME,
    MODELS_DIR,
    PredictionPipeline,
)
from ml_service.core.training.segmentation_pipeline import SegmentationPipeline

logger = logging.getLogger(__name__)
router = APIRouter()

# ---------------------------------------------------------------------------
# Estado en memoria del último entrenamiento (simple para MVP)
# ---------------------------------------------------------------------------
_last_training_result: dict | None = None
_training_in_progress: bool = False


# ---------------------------------------------------------------------------
# Segmentación
# ---------------------------------------------------------------------------
def _run_segmentation_training() -> None:
    """Entrena el modelo de clustering de suscriptores en segundo plano."""
    pipeline = SegmentationPipeline()
    # pipeline.train(data)  # Se conectará cuando tengamos datos reales
    logger.info("Segmentación completada (pendiente de datos reales).")


@router.post("/segmentation/retrain", summary="Re-entrenar modelo de segmentación")
async def retrain_segmentation(background_tasks: BackgroundTasks):
    """
    Lanza el proceso de re-entrenamiento del modelo de clustering (K-Means / RFM)
    en segundo plano. No bloquea la respuesta.
    """
    background_tasks.add_task(_run_segmentation_training)
    return {"message": "Entrenamiento de segmentación iniciado en segundo plano"}


# ---------------------------------------------------------------------------
# Predicción de conversión
# ---------------------------------------------------------------------------
def _run_prediction_training() -> None:
    """
    Entrena el modelo de predicción de conversión con el dataset UCI Bank Marketing.
    Guarda el resultado en la variable global para consulta posterior.
    """
    global _last_training_result, _training_in_progress
    _training_in_progress = True
    try:
        pipeline = PredictionPipeline()
        result = pipeline.train()
        _last_training_result = result
        logger.info(
            "Entrenamiento completado. Mejor modelo: %s | F1=%.3f",
            result["best_model"],
            result["best_f1_score"],
        )
    except Exception as exc:
        _last_training_result = {"error": str(exc)}
        logger.exception("Error durante el entrenamiento: %s", exc)
    finally:
        _training_in_progress = False


@router.post("/prediction/retrain", summary="Entrenar modelo de predicción de conversión")
async def retrain_prediction(background_tasks: BackgroundTasks):
    """
    Lanza el entrenamiento del modelo de predicción de conversión en segundo plano.

    Flujo:
        1. Carga el dataset UCI Bank Marketing (45,211 registros)
        2. Aplica Feature Engineering y SMOTE
        3. Evalúa Random Forest, XGBoost, Logistic Regression y Naive Bayes
        4. Serializa el mejor modelo en models/conversion_predictor.pkl
        5. Registra métricas en MLflow

    Consulta el resultado con GET /training/prediction/status
    """
    if _training_in_progress:
        raise HTTPException(
            status_code=409,
            detail="Ya hay un entrenamiento en progreso. Espera a que termine.",
        )
    background_tasks.add_task(_run_prediction_training)
    return {
        "message": "Entrenamiento de predicción iniciado en segundo plano",
        "dataset": "UCI Bank Marketing — bank-full.csv (45,211 registros)",
        "models": ["random_forest", "xgboost", "logistic_regression", "naive_bayes"],
        "check_status_at": "/training/prediction/status",
    }


@router.get("/prediction/status", summary="Estado del último entrenamiento")
async def get_training_status():
    """
    Devuelve el estado y métricas del último entrenamiento ejecutado.
    """
    model_path = MODELS_DIR / f"{MODEL_NAME}.pkl"
    return {
        "training_in_progress": _training_in_progress,
        "model_exists": model_path.exists(),
        "model_path": str(model_path),
        "last_result": _last_training_result,
    }

