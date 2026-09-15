"""
PredictionService — Orquesta la predicción de conversión de clientes.

Recibe datos crudos de clientes (o contactos de campaña), los pasa al
PredictorModel y retorna la probabilidad de conversión para cada uno.

Diseñado para la tesis:
    "Sistema web con ML para la gestión de campañas digitales - Lima 2026"

Flujo:
    Frontend/Laravel → POST /api/v1/prediction/score
    → PredictionService.predict_conversion(request)
    → PredictorModel.predict_proba(features)
    → [{"client_id": 1, "probability": 0.72, "will_convert": true}, ...]
"""
from __future__ import annotations

import logging
from typing import Any, List, Optional

from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ml_service.core.models.predictor import PredictorModel

logger = logging.getLogger(__name__)

# Instancia singleton del modelo (se carga una vez al arrancar el servidor)
_model_instance: PredictorModel | None = None


def _get_model() -> PredictorModel:
    """Retorna la instancia singleton del modelo (lazy load)."""
    global _model_instance
    if _model_instance is None:
        _model_instance = PredictorModel()
    return _model_instance


# ---------------------------------------------------------------------------
# Schemas de entrada / salida
# ---------------------------------------------------------------------------

class ClientFeatures(BaseModel):
    """
    Features de un cliente/contacto para predecir su probabilidad de conversión.

    Basado en las columnas del dataset UCI Bank Marketing mapeadas al
    contexto de una agencia de diseño web.

    Todos los campos tienen valores por defecto para facilitar pruebas
    con datos parciales. En producción, el backend de Laravel debe enviar
    los datos más completos posibles.
    """
    # Datos demográficos
    age: int = Field(default=35, ge=18, le=100, description="Edad del cliente")
    job: str = Field(default="admin.", description="Ocupación: admin., technician, services, etc.")
    marital: str = Field(default="married", description="Estado civil: married, single, divorced")
    education: str = Field(default="secondary", description="Nivel educativo: primary, secondary, tertiary")

    # Situación financiera
    default: str = Field(default="no", description="¿Tiene crédito en mora? yes/no")
    balance: float = Field(default=1000.0, description="Balance promedio anual en cuenta")
    housing: str = Field(default="no", description="¿Tiene préstamo hipotecario? yes/no")
    loan: str = Field(default="no", description="¿Tiene préstamo personal? yes/no")

    # Datos de contacto de la campaña actual
    contact: str = Field(default="cellular", description="Tipo de contacto: cellular, telephone, unknown")
    day: int = Field(default=15, ge=1, le=31, description="Día del mes del último contacto")
    month: str = Field(default="may", description="Mes del último contacto: jan, feb, ..., dec")
    duration: int = Field(default=180, ge=0, description="Duración del contacto en segundos")
    campaign: int = Field(default=2, ge=1, description="Número de contactos en esta campaña")

    # Historial de campañas anteriores
    pdays: int = Field(default=-1, description="Días desde el último contacto previo (-1 = nunca)")
    previous: int = Field(default=0, ge=0, description="Contactos en campañas anteriores")
    poutcome: str = Field(default="unknown", description="Resultado campaña anterior: success, failure, other, unknown")


class PredictionRequest(BaseModel):
    """Request para predecir la conversión de una lista de clientes."""
    campaign_id: Optional[int] = Field(default=None, description="ID de la campaña (opcional, para logging)")
    clients: List[ClientFeatures] = Field(
        ...,
        min_length=1,
        description="Lista de clientes a evaluar",
    )


class PredictionResponse(BaseModel):
    """Resultado de predicción para un cliente."""
    client_index: int = Field(description="Índice del cliente en la lista enviada (0-based)")
    probability: float = Field(description="Probabilidad de conversión (0.0 a 1.0)")
    will_convert: bool = Field(description="True si la probabilidad supera el umbral del 50%")
    confidence: str = Field(description="Alta / Media / Baja según la probabilidad")


# ---------------------------------------------------------------------------
# Servicio
# ---------------------------------------------------------------------------

class PredictionService:
    """
    Orquestador para predecir tasas de conversión de clientes.

    Usa PredictorModel (singleton) para mantener el modelo en memoria
    y no cargarlo en cada request.
    """

    THRESHOLD = 0.50  # Umbral de conversión (configurable)

    def __init__(self, db: Session = None):
        self.db = db  # Disponible para futuras consultas a DB
        self.model = _get_model()

    def predict_conversion(self, request: PredictionRequest) -> List[PredictionResponse]:
        """
        Predice la probabilidad de conversión para cada cliente en el request.

        Args:
            request: PredictionRequest con lista de clientes y sus features.

        Returns:
            Lista de PredictionResponse con probabilidades y clasificación.
        """
        if not self.model.is_ready:
            raise RuntimeError(
                "El modelo no está entrenado. "
                "Ejecuta POST /api/v1/training/prediction/retrain primero."
            )

        # Convertir Pydantic → lista de dicts para el modelo
        features_list: List[dict[str, Any]] = [
            client.model_dump() for client in request.clients
        ]

        logger.info(
            "Prediciendo conversión para %d cliente(s) [campaign_id=%s]",
            len(features_list),
            request.campaign_id,
        )

        # Inferencia
        probabilities = self.model.predict_proba(features_list)

        # Construir respuestas
        results = []
        for idx, prob in enumerate(probabilities):
            results.append(
                PredictionResponse(
                    client_index=idx,
                    probability=prob,
                    will_convert=prob >= self.THRESHOLD,
                    confidence=self._confidence_label(prob),
                )
            )

        logger.info(
            "Resultado: %d van a convertir de %d (%.1f%%)",
            sum(1 for r in results if r.will_convert),
            len(results),
            sum(1 for r in results if r.will_convert) / len(results) * 100,
        )

        return results

    def get_model_info(self) -> dict:
        """Retorna información del modelo actualmente cargado."""
        return self.model.model_info

    @staticmethod
    def _confidence_label(prob: float) -> str:
        """Clasifica la confianza de la predicción."""
        if prob >= 0.70:
            return "Alta"
        if prob >= 0.40:
            return "Media"
        return "Baja"
