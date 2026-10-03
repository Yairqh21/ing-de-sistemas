"""
Prediction Pipeline — Entrenamiento del modelo de conversión de campañas digitales.

Flujo completo según metodología CRISP-DM (Villacorta [38]):
    1. Carga y limpieza del dataset UCI Bank Marketing
    2. Feature Engineering
    3. Balanceo de clases con SMOTE
    4. Entrenamiento de múltiples modelos (Random Forest, XGBoost, Logistic Regression)
    5. Evaluación con métricas de clasificación (F1, AUC-ROC, Accuracy)
    6. Serialización del mejor modelo en disco y registro en MLflow

Referencia de benchmark (Paulo et al. [35]):
    - Random Forest: F1-Score ≈ 62.2%, Precisión ≈ 62.4%
    - Naive Bayes baseline: Precisión ≈ 32%
"""

from __future__ import annotations

import logging
from pathlib import Path

import joblib
import urllib.request
import zipfile
import mlflow
import mlflow.sklearn
import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTE
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.naive_bayes import GaussianNB
from xgboost import XGBClassifier

from ml_service.core.preprocessing.feature_engineering import (
    CATEGORICAL_FEATURES,
    NUMERIC_FEATURES,
    TARGET_COLUMN,
    FeatureEngineer,
)
from ml_service.core.training.evaluator import ModelEvaluator
from ml_service.infra.model_registry import ModelRegistry

logger = logging.getLogger(__name__)
from ml_service.config.settings import get_settings as _get_settings

_settings = _get_settings()

# ---------------------------------------------------------------------------
# Rutas y constantes
# ---------------------------------------------------------------------------
# parents[4] desde prediction_pipeline.py → ml-service/ (raíz del proyecto)
# .../ml-service/src/ml_service/core/training/prediction_pipeline.py
#   [0]=training  [1]=core  [2]=ml_service  [3]=src  [4]=ml-service ✅
_PROJECT_ROOT = Path(__file__).resolve().parents[4]
DATASET_DIR = _PROJECT_ROOT / "training" / "datasets" / "bank_marketing"
DATASET_PATH = DATASET_DIR / "bank-full.csv"
MODELS_DIR = _PROJECT_ROOT / "models" / "prediction"
# MLflow usa la misma MySQL que la app (MLFLOW_TRACKING_URI del .env)
MLFLOW_TRACKING_URI = _settings.MLFLOW_TRACKING_URI
MODEL_NAME = "conversion_predictor"

# Semilla fija para reproducibilidad (requisito de rigor científico en tesis)
RANDOM_STATE = 42
CV_FOLDS = 5


class PredictionPipeline:
    """
    Pipeline encargado de entrenar el modelo predictivo de conversión y registrarlo.

    El modelo predice la probabilidad de que un destinatario de una campaña de
    email marketing realice una conversión (consulta directa a la agencia),
    mapeando la variable objetivo `y` del dataset UCI Bank Marketing.

    Uso:
        pipeline = PredictionPipeline()
        results = pipeline.train()
        # → Guarda el mejor modelo en models/conversion_predictor.pkl
        # → Registra métricas en MLflow
    """

    def __init__(self):
        self.registry = ModelRegistry()
        self.engineer = FeatureEngineer()
        self._best_model = None
        self._best_model_name: str = ""
        self._best_f1: float = 0.0
        MODELS_DIR.mkdir(parents=True, exist_ok=True)

    # ------------------------------------------------------------------
    # Carga de datos
    # ------------------------------------------------------------------
    def load_data(self, path: Path | None = None) -> pd.DataFrame:
        """
        Carga el dataset UCI Bank Marketing desde disco.

        Args:
            path: Ruta al CSV. Si es None, usa bank-full.csv por defecto.

        Returns:
            DataFrame limpio con 45,211 registros.
        """
        csv_path = path or DATASET_PATH
        if not csv_path.exists():
            logger.info("Dataset de predicción no encontrado. Descargando desde UCI ML Repository...")
            DATASET_DIR.mkdir(parents=True, exist_ok=True)
            zip_path = DATASET_DIR / "bank.zip"
            url = "https://archive.ics.uci.edu/ml/machine-learning-databases/00222/bank.zip"
            urllib.request.urlretrieve(url, zip_path)
            with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                zip_ref.extractall(DATASET_DIR)
            zip_path.unlink() # Limpiar zip
            logger.info("Descarga y extracción completada.")

        df = pd.read_csv(csv_path, sep=";", quotechar='"')
        logger.info("Dataset cargado: %d filas, %d columnas", len(df), len(df.columns))

        # Validar columnas requeridas
        required = set(NUMERIC_FEATURES + CATEGORICAL_FEATURES + [TARGET_COLUMN])
        missing = required - set(df.columns)
        if missing:
            raise ValueError(f"Columnas faltantes en el dataset: {missing}")

        return df

    # ------------------------------------------------------------------
    # Entrenamiento
    # ------------------------------------------------------------------
    def train(self, data_path: Path | None = None) -> dict:
        """
        Ejecuta el ciclo completo de entrenamiento CRISP-DM:
            1. Carga y validación del dataset
            2. Feature Engineering
            3. Balanceo de clases con SMOTE
            4. Cross-validation de 4 modelos
            5. Selección y serialización del mejor modelo
            6. Registro en MLflow

        Args:
            data_path: Ruta opcional al CSV de entrenamiento.

        Returns:
            dict con las métricas de todos los modelos evaluados.
        """
        logger.info("=== Iniciando entrenamiento del modelo de conversión ===")

        # 1. Cargar datos
        df = self.load_data(data_path)

        # 2. Feature Engineering (crea features derivadas + encoding + scaling)
        logger.info("Fase 2: Feature Engineering...")
        X, y = self.engineer.fit_transform(df)
        logger.info(
            "Features generadas: %d | Distribución de clases: %s",
            X.shape[1],
            dict(zip(*np.unique(y, return_counts=True))),
        )

        # 3. Balanceo de clases con SMOTE
        # El dataset tiene ~88% "no" y ~12% "yes" → sin balanceo el modelo
        # aprende a predecir siempre "no". SMOTE genera muestras sintéticas
        # de la clase minoritaria (conversión = 1).
        logger.info("Fase 3: Balanceo de clases con SMOTE...")
        smote = SMOTE(random_state=RANDOM_STATE)
        X_balanced, y_balanced = smote.fit_resample(X, y)
        logger.info(
            "Post-SMOTE — Distribución: %s",
            dict(zip(*np.unique(y_balanced, return_counts=True))),
        )

        # 4. Definir modelos candidatos
        # Random Forest es el modelo principal (Paulo et al. [35], Forero-Corba [42])
        # XGBoost y GBM como comparativos (Dairo y Szűcs [21], Al Oraini [20])
        # Logistic Regression y Naive Bayes como baselines
        models: dict = {
            "random_forest": RandomForestClassifier(
                n_estimators=200,
                max_depth=None,
                class_weight="balanced",
                n_jobs=1,
                random_state=RANDOM_STATE,
            ),
            "xgboost": XGBClassifier(
                n_estimators=200,
                learning_rate=0.05,
                max_depth=6,
                scale_pos_weight=1,
                eval_metric="logloss",
                random_state=RANDOM_STATE,
                verbosity=0,
            ),
            "logistic_regression": LogisticRegression(
                class_weight="balanced",
                max_iter=1000,
                random_state=RANDOM_STATE,
            ),
            "naive_bayes": GaussianNB(),  # Baseline inferior (≈32% según Paulo et al.)
        }

        # 5. Evaluación con Stratified K-Fold Cross-Validation (k=5)
        # StratifiedKFold preserva la proporción de clases en cada fold
        cv = StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=RANDOM_STATE)
        scoring = ["f1", "accuracy", "roc_auc", "precision", "recall"]

        all_results: dict = {}
        logger.info("Fase 4: Cross-Validation de %d modelos (k=%d folds)...", len(models), CV_FOLDS)

        # Configurar MLflow con la URI del .env (MySQL compartida con la app)
        mlflow.set_tracking_uri(MLFLOW_TRACKING_URI)
        logger.info("MLflow tracking URI: %s", MLFLOW_TRACKING_URI)

        with mlflow.start_run(run_name="conversion_predictor_training"):
            try:
                mlflow.log_param("dataset", "UCI Bank Marketing — bank-full.csv")
                mlflow.log_param("n_samples", len(df))
                mlflow.log_param("n_features", X.shape[1])
                mlflow.log_param("cv_folds", CV_FOLDS)
                mlflow.log_param("smote_applied", True)
            except Exception as mlf_err:
                logger.warning("MLflow param logging falló (no crítico): %s", mlf_err)

            for model_name, model in models.items():
                logger.info("  → Evaluando: %s", model_name)
                cv_results = cross_validate(
                    model, X_balanced, y_balanced,
                    cv=cv,
                    scoring=scoring,
                    return_train_score=False,
                    n_jobs=1,
                )
                metrics = {
                    "f1_mean": float(np.mean(cv_results["test_f1"])),
                    "f1_std": float(np.std(cv_results["test_f1"])),
                    "accuracy_mean": float(np.mean(cv_results["test_accuracy"])),
                    "roc_auc_mean": float(np.mean(cv_results["test_roc_auc"])),
                    "precision_mean": float(np.mean(cv_results["test_precision"])),
                    "recall_mean": float(np.mean(cv_results["test_recall"])),
                }
                all_results[model_name] = metrics

                # Registrar en MLflow con prefijo del modelo
                try:
                    for metric_key, metric_val in metrics.items():
                        mlflow.log_metric(f"{model_name}_{metric_key}", metric_val)
                except Exception as mlf_err:
                    logger.warning("MLflow metric logging falló (no crítico): %s", mlf_err)

                logger.info(
                    "    F1=%.3f ± %.3f | AUC=%.3f | Acc=%.3f",
                    metrics["f1_mean"], metrics["f1_std"],
                    metrics["roc_auc_mean"], metrics["accuracy_mean"],
                )

                # Seleccionar mejor modelo por F1-Score
                if metrics["f1_mean"] > self._best_f1:
                    self._best_f1 = metrics["f1_mean"]
                    self._best_model_name = model_name
                    self._best_model = model

            logger.info(
                "Mejor modelo: %s (F1=%.3f)",
                self._best_model_name, self._best_f1,
            )

            # 6. Entrenar el mejor modelo con TODOS los datos balanceados
            logger.info("Fase 5: Entrenando %s con dataset completo...", self._best_model_name)
            self._best_model.fit(X_balanced, y_balanced)

            # Serializar modelo + preprocessor juntos para inferencia
            model_bundle = {
                "model": self._best_model,
                "feature_engineer": self.engineer,
                "model_name": self._best_model_name,
                "metrics": all_results[self._best_model_name],
                "feature_names": self.engineer.get_feature_names(),
            }
            model_path = MODELS_DIR / f"{MODEL_NAME}.pkl"
            joblib.dump(model_bundle, model_path)
            logger.info("Modelo serializado en: %s", model_path)

            # Registrar en MLflow (opcional — el modelo ya está guardado en disco)
            try:
                mlflow.sklearn.log_model(self._best_model, MODEL_NAME)
                mlflow.log_param("best_model", self._best_model_name)
                mlflow.log_metric("best_f1", self._best_f1)
                mlflow.log_artifact(str(model_path))
            except Exception as mlf_err:
                logger.warning("MLflow final logging falló (no crítico): %s", mlf_err)


        logger.info("=== Entrenamiento completado ===")
        return {
            "best_model": self._best_model_name,
            "best_f1_score": self._best_f1,
            "all_results": all_results,
        }

    # ------------------------------------------------------------------
    # Fine-tuning con datos reales de la agencia
    # ------------------------------------------------------------------
    def fine_tune(self, real_data: pd.DataFrame) -> dict:
        """
        Re-entrena el modelo base con los registros reales de la agencia (n=234).

        Usa los datos reales del pre-test y post-test para ajustar el modelo
        previamente entrenado con UCI Bank Marketing.

        Args:
            real_data: DataFrame con las métricas de campañas reales.
                       Debe contener al menos: segment, sent_at, opened, clicked, converted.

        Returns:
            dict con métricas del fine-tuning.
        """
        if self._best_model is None:
            raise RuntimeError(
                "No hay modelo entrenado. Ejecuta train() primero "
                "o carga un modelo serializado."
            )
        logger.info(
            "Fine-tuning con %d registros reales de la agencia...", len(real_data)
        )
        # El fine-tuning específico se implementará cuando se tengan
        # los datos reales del pre-test (O₁ del diseño pre-experimental)
        return {"status": "pending_real_data", "n_records": len(real_data)}

    # ------------------------------------------------------------------
    # Predicción en producción
    # ------------------------------------------------------------------
    def predict(self, subscriber_features: dict) -> dict:
        """
        Predice la probabilidad de conversión para un suscriptor dado.

        Args:
            subscriber_features: Dict con las features del suscriptor.

        Returns:
            dict con conversion_probability y recommended_send.
        """
        model_path = MODELS_DIR / f"{MODEL_NAME}.pkl"
        if not model_path.exists():
            raise FileNotFoundError(
                "Modelo no encontrado. Ejecuta train() primero."
            )

        bundle = joblib.load(model_path)
        model: RandomForestClassifier = bundle["model"]
        engineer: FeatureEngineer = bundle["feature_engineer"]

        df = pd.DataFrame([subscriber_features])
        X = engineer.transform(df)
        prob = float(model.predict_proba(X)[0][1])

        return {
            "conversion_probability": round(prob, 4),
            "recommended_send": prob >= 0.5,
            "model_used": bundle["model_name"],
        }
