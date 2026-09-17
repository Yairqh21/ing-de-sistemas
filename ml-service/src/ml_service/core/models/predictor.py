"""
PredictorModel — Carga y usa el modelo entrenado desde conversion_predictor.pkl.

El bundle guardado por PredictionPipeline contiene:
    {
        "model": <sklearn estimator>,
        "feature_engineer": <FeatureEngineer>,
        "model_name": str,
        "metrics": dict,
        "feature_names": list,
    }
"""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import joblib
import pandas as pd

logger = logging.getLogger(__name__)

# Ruta al modelo entrenado (misma lógica que en prediction_pipeline.py)
# predictor.py está en: ml-service/src/ml_service/core/models/
#   [0]=models  [1]=core  [2]=ml_service  [3]=src  [4]=ml-service  ✅
_PROJECT_ROOT = Path(__file__).resolve().parents[4]
_MODEL_PATH = _PROJECT_ROOT / "models" / "conversion_predictor.pkl"


class PredictorModel:
    """
    Carga el modelo entrenado (.pkl) y expone predict_proba().

    El modelo internamente aplica el mismo FeatureEngineer usado en el
    entrenamiento, por lo que acepta un diccionario con las columnas
    originales del dataset (UCI Bank Marketing o equivalente de la agencia).

    Uso:
        model = PredictorModel()
        prob = model.predict_proba([{"age": 35, "job": "admin.", ...}])
        # → [0.72]   (probabilidad de conversión entre 0 y 1)
    """

    def __init__(self, model_path: Path | str | None = None):
        self._path = Path(model_path) if model_path else _MODEL_PATH
        self._bundle: dict[str, Any] | None = None
        self._load_model()

    # ------------------------------------------------------------------
    # Carga
    # ------------------------------------------------------------------
    def _load_model(self) -> None:
        """Carga el bundle serializado desde disco."""
        if not self._path.exists():
            logger.warning(
                "Modelo no encontrado en %s. "
                "Lanza POST /api/v1/training/prediction/retrain para entrenarlo.",
                self._path,
            )
            return
        try:
            self._bundle = joblib.load(self._path)
            logger.info(
                "Modelo cargado: %s | F1=%.3f",
                self._bundle.get("model_name", "?"),
                self._bundle.get("metrics", {}).get("f1_mean", 0.0),
            )
        except Exception as exc:
            logger.error("Error cargando el modelo desde %s: %s", self._path, exc)
            self._bundle = None

    @property
    def is_ready(self) -> bool:
        """True si el modelo está cargado y listo para predecir."""
        return self._bundle is not None

    @property
    def model_info(self) -> dict:
        """Información del modelo actualmente cargado."""
        if not self._bundle:
            return {"status": "no model loaded", "path": str(self._path)}
        return {
            "status": "ready",
            "model_name": self._bundle.get("model_name"),
            "metrics": self._bundle.get("metrics", {}),
            "feature_names": self._bundle.get("feature_names", []),
            "model_path": str(self._path),
        }

    # ------------------------------------------------------------------
    # Predicción
    # ------------------------------------------------------------------
    def predict_proba(self, data: list[dict[str, Any]]) -> list[float]:
        """
        Retorna la probabilidad de conversión (0.0 a 1.0) para cada registro.

        Args:
            data: Lista de diccionarios. Cada dict tiene las columnas del
                  dataset (age, job, balance, duration, campaign, etc.).
                  Las columnas faltantes se rellenan con el valor más frecuente
                  del entrenamiento o con 0.

        Returns:
            Lista de probabilidades flotantes en el mismo orden que `data`.

        Raises:
            RuntimeError: Si el modelo no está cargado.
        """
        if not self.is_ready:
            raise RuntimeError(
                "El modelo no está cargado. "
                "Ejecuta POST /api/v1/training/prediction/retrain primero."
            )
        if not data:
            return []

        df = pd.DataFrame(data)

        # Aplicar el mismo FeatureEngineer que se usó en el entrenamiento
        engineer = self._bundle["feature_engineer"]
        try:
            X = engineer.transform(df)
        except Exception as exc:
            logger.error("Error en FeatureEngineer.transform: %s", exc)
            raise RuntimeError(f"Error preprocesando features: {exc}") from exc

        # Predecir probabilidades (columna 1 = clase positiva = conversión)
        model = self._bundle["model"]
        try:
            probas = model.predict_proba(X)[:, 1]
            return [round(float(p), 4) for p in probas]
        except Exception as exc:
            logger.error("Error en model.predict_proba: %s", exc)
            raise RuntimeError(f"Error en la predicción: {exc}") from exc
