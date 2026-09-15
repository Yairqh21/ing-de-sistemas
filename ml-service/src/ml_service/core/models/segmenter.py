"""
SegmenterModel — Carga y usa el modelo de Clustering (K-Means) entrenado.

El bundle guardado por SegmentationPipeline contiene:
    {
        "scaler": <StandardScaler>,
        "kmeans": <KMeans>,
        "model_name": str,
        "metrics": dict,
        "n_clusters": int
    }
"""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
import numpy as np

logger = logging.getLogger(__name__)

_PROJECT_ROOT = Path(__file__).resolve().parents[4]
_MODEL_PATH = _PROJECT_ROOT / "models" / "customer_segmenter.pkl"

class SegmenterModel:
    """
    Carga el modelo K-Means (.pkl) y asigna un clúster a cada cliente.
    """

    def __init__(self, model_path: Path | str | None = None):
        self._path = Path(model_path) if model_path else _MODEL_PATH
        self._bundle: dict[str, Any] | None = None
        self._load_model()

    def _load_model(self) -> None:
        """Carga el bundle serializado desde disco."""
        if not self._path.exists():
            logger.warning(
                "Modelo de segmentación no encontrado en %s. "
                "Entrena el modelo primero.",
                self._path,
            )
            return
        try:
            self._bundle = joblib.load(self._path)
            logger.info(
                "Modelo K-Means cargado: k=%d | Silhouette=%.3f",
                self._bundle.get("n_clusters", 0),
                self._bundle.get("metrics", {}).get("silhouette_score", 0.0),
            )
        except Exception as exc:
            logger.error("Error cargando el modelo desde %s: %s", self._path, exc)
            self._bundle = None

    @property
    def is_ready(self) -> bool:
        return self._bundle is not None

    def predict(self, data: list[dict[str, Any]]) -> list[int]:
        """
        Toma una lista de diccionarios (datos de clientes) y retorna su Segment ID (Cluster).
        """
        if not self.is_ready:
            raise RuntimeError(
                "El modelo de segmentación no está cargado. "
                "Ejecuta el entrenamiento primero."
            )
        if not data:
            return []

        df = pd.DataFrame(data)
        
        # Mapear los campos del request a lo que espera el modelo (RFM)
        # El request trae: recency_days, frequency, monetary_value
        rfm_df = pd.DataFrame()
        rfm_df['Recency'] = df.get('recency_days', 0)
        rfm_df['Frequency'] = df.get('frequency', 0)
        rfm_df['Monetary'] = df.get('monetary_value', 0)

        # 1. Transformación Log (igual que en el entrenamiento)
        rfm_log = np.log1p(rfm_df)
        
        # 2. Escalar (StandardScaler)
        scaler = self._bundle["scaler"]
        rfm_scaled = scaler.transform(rfm_log)
        
        # 3. Predecir
        kmeans = self._bundle["kmeans"]
        predictions = kmeans.predict(rfm_scaled)
        
        return [int(p) for p in predictions]
