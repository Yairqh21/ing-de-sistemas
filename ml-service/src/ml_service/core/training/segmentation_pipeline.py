"""
Pipeline de Entrenamiento — Segmentación RFM (K-Means)

Este módulo se encarga de:
1. Cargar el dataset de historial de interacciones (Online Retail II o equivalente).
2. Limpiar datos y calcular métricas RFM (Recency, Frequency, Monetary).
3. Entrenar un modelo KMeans.
4. Serializar el pipeline completo (Scaler + KMeans) para uso en inferencia.
5. Registrar métricas en MLflow.
"""

import logging
from pathlib import Path
import pandas as pd
import numpy as np
import urllib.request
import os
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
import mlflow
import joblib
import datetime as dt

from ml_service.config.settings import get_settings

logger = logging.getLogger(__name__)
_settings = get_settings()

_PROJECT_ROOT = Path(__file__).resolve().parents[4]
DATASET_DIR = _PROJECT_ROOT / "training" / "datasets" / "online_retail_ii"
DATASET_PATH = DATASET_DIR / "online_retail_II.xlsx"
MODELS_DIR = _PROJECT_ROOT / "models" / "segmentation"
MLFLOW_TRACKING_URI = _settings.MLFLOW_TRACKING_URI

MODEL_NAME = "customer_segmenter"
RANDOM_STATE = 42

class SegmentationPipeline:
    """
    Pipeline para entrenar el modelo de clustering (segmentación no supervisada)
    basado en métricas RFM.
    """
    def __init__(self, n_clusters: int = 4):
        self.n_clusters = n_clusters
        self.scaler = StandardScaler()
        self.kmeans = KMeans(n_clusters=self.n_clusters, random_state=RANDOM_STATE, n_init=10)
        self._best_score = 0.0

    def _load_and_clean_data(self) -> pd.DataFrame:
        """Carga y limpia el dataset crudo."""
        logger.info("Fase 1: Cargando dataset desde %s...", DATASET_PATH)
        if not DATASET_PATH.exists():
            logger.info("Dataset no encontrado localmente. Descargando desde UCI ML Repository (esto tomará unos minutos)...")
            DATASET_DIR.mkdir(parents=True, exist_ok=True)
            url = "https://archive.ics.uci.edu/ml/machine-learning-databases/00502/online_retail_II.xlsx"
            urllib.request.urlretrieve(url, DATASET_PATH)
            logger.info("Descarga completada.")
            
        df = pd.read_excel(DATASET_PATH, sheet_name="Year 2009-2010")
        
        logger.info("Fase 2: Limpieza de datos...")
        # Eliminar nulos en CustomerID
        df.dropna(subset=['Customer ID'], inplace=True)
        df['Customer ID'] = df['Customer ID'].astype(int)
        
        # Eliminar devoluciones (Invoices que empiezan con C)
        df = df[~df['Invoice'].astype(str).str.contains('C')]
        
        # Eliminar precios y cantidades negativas o cero
        df = df[(df['Quantity'] > 0) & (df['Price'] > 0)]
        
        # Total Price per row
        df['TotalPrice'] = df['Quantity'] * df['Price']
        return df

    def _calculate_rfm(self, df: pd.DataFrame) -> pd.DataFrame:
        """Calcula métricas RFM por cliente."""
        logger.info("Fase 3: Calculando RFM (Recency, Frequency, Monetary)...")
        snapshot_date = df['InvoiceDate'].max() + dt.timedelta(days=1)
        
        rfm = df.groupby('Customer ID').agg({
            'InvoiceDate': lambda x: (snapshot_date - x.max()).days, # Recency
            'Invoice': 'nunique',                                    # Frequency
            'TotalPrice': 'sum'                                      # Monetary
        })
        
        rfm.rename(columns={
            'InvoiceDate': 'Recency',
            'Invoice': 'Frequency',
            'TotalPrice': 'Monetary'
        }, inplace=True)
        
        return rfm

    def train(self) -> dict:
        """
        Ejecuta el pipeline completo de entrenamiento.
        """
        logger.info("=== Iniciando Entrenamiento: Segmentación RFM (K-Means) ===")
        
        try:
            df_raw = self._load_and_clean_data()
            rfm = self._calculate_rfm(df_raw)
        except Exception as e:
            logger.error("Error procesando datos: %s", e)
            return {"error": str(e)}

        logger.info("Fase 4: Transformación (Log + Scaling)...")
        # Log transformation para reducir sesgo
        rfm_log = np.log1p(rfm)
        rfm_scaled = self.scaler.fit_transform(rfm_log)

        logger.info("Fase 5: Entrenando K-Means (k=%d)...", self.n_clusters)
        
        mlflow.set_tracking_uri(MLFLOW_TRACKING_URI)
        
        with mlflow.start_run(run_name="rfm_segmentation_training"):
            try:
                mlflow.log_param("dataset", "Online Retail II (09-10)")
                mlflow.log_param("n_samples", len(rfm))
                mlflow.log_param("n_clusters", self.n_clusters)
                mlflow.log_param("algorithm", "K-Means")
            except Exception as mlf_err:
                logger.warning("MLflow param logging falló (no crítico): %s", mlf_err)

            # Fit K-Means
            self.kmeans.fit(rfm_scaled)
            
            # Evaluar con Silhouette Score (usamos muestra para evitar MemoryError)
            self._best_score = silhouette_score(rfm_scaled, self.kmeans.labels_, sample_size=1000, random_state=RANDOM_STATE)
            logger.info("Silhouette Score: %.4f", self._best_score)
            
            try:
                mlflow.log_metric("silhouette_score", self._best_score)
            except Exception as mlf_err:
                logger.warning("MLflow metric logging falló (no crítico): %s", mlf_err)

            # Serializar modelo completo (Scaler + KMeans)
            model_bundle = {
                "scaler": self.scaler,
                "kmeans": self.kmeans,
                "model_name": MODEL_NAME,
                "metrics": {"silhouette_score": self._best_score},
                "n_clusters": self.n_clusters
            }
            
            model_path = MODELS_DIR / f"{MODEL_NAME}.pkl"
            MODELS_DIR.mkdir(parents=True, exist_ok=True)
            joblib.dump(model_bundle, model_path)
            logger.info("Modelo serializado en: %s", model_path)

            try:
                mlflow.sklearn.log_model(self.kmeans, MODEL_NAME)
                mlflow.log_artifact(str(model_path))
            except Exception as mlf_err:
                logger.warning("MLflow final logging falló (no crítico): %s", mlf_err)

        logger.info("=== Entrenamiento completado ===")
        return {
            "model_name": MODEL_NAME,
            "silhouette_score": self._best_score,
            "n_clusters": self.n_clusters,
            "n_clients": len(rfm)
        }
