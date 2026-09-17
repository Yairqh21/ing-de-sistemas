"""
Model Evaluator — Métricas de clasificación y clustering para los modelos del sistema.

Métricas de clasificación (supervisado — predicción de conversión):
    - F1-Score : métrica principal (maneja desbalanceo de clases)
    - AUC-ROC  : capacidad discriminativa del modelo
    - Accuracy : exactitud global
    - Precision / Recall : equilibrio entre falsos positivos y negativos
    - Classification Report : reporte completo por clase

Benchmark de referencia (Paulo et al. [35]):
    - Random Forest: F1 ≈ 62.2% | Accuracy ≈ 62.4%
    - Naive Bayes (baseline): Accuracy ≈ 32%
"""

from __future__ import annotations

import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    silhouette_score,
)


class ModelEvaluator:
    """
    Clase utilitaria para evaluar el desempeño de los modelos antes de
    registrarlos o promoerlos a producción.
    """

    # ------------------------------------------------------------------
    # Clasificación supervisada (predicción de conversión / CTR)
    # ------------------------------------------------------------------
    @staticmethod
    def evaluate_classification(
        y_true,
        y_pred,
        y_prob=None,
        model_name: str = "model",
    ) -> dict:
        """
        Calcula métricas completas para el modelo de predicción de conversión.

        Args:
            y_true  : Etiquetas reales (0=no convirtió, 1=convirtió).
            y_pred  : Predicciones binarias del modelo.
            y_prob  : Probabilidades predichas (requerido para AUC-ROC).
            model_name: Nombre del modelo para el reporte.

        Returns:
            dict con todas las métricas calculadas.
        """
        metrics = {
            "model": model_name,
            "accuracy": round(accuracy_score(y_true, y_pred), 4),
            "f1_score": round(f1_score(y_true, y_pred, zero_division=0), 4),
            "precision": round(precision_score(y_true, y_pred, zero_division=0), 4),
            "recall": round(recall_score(y_true, y_pred, zero_division=0), 4),
        }

        # AUC-ROC requiere probabilidades (predict_proba)
        if y_prob is not None:
            metrics["roc_auc"] = round(roc_auc_score(y_true, y_prob), 4)

        # Reporte detallado por clase (útil para análisis estadístico en SPSS)
        metrics["classification_report"] = classification_report(
            y_true, y_pred,
            target_names=["No Convirtió (0)", "Convirtió (1)"],
            zero_division=0,
        )

        # Benchmark de la tesis (Paulo et al. [35])
        benchmark_f1 = 0.622
        metrics["beats_benchmark"] = metrics["f1_score"] > benchmark_f1
        metrics["benchmark_f1"] = benchmark_f1

        return metrics

    @staticmethod
    def compare_models(results: dict[str, dict]) -> pd.DataFrame:
        """
        Genera una tabla comparativa de métricas para todos los modelos evaluados.

        Args:
            results: Dict { nombre_modelo: { métricas } } generado por PredictionPipeline.

        Returns:
            DataFrame ordenado por F1-Score descendente.
        """
        rows = []
        for model_name, metrics in results.items():
            rows.append({
                "Modelo": model_name,
                "F1-Score": metrics.get("f1_mean", metrics.get("f1_score", 0)),
                "AUC-ROC": metrics.get("roc_auc_mean", metrics.get("roc_auc", 0)),
                "Accuracy": metrics.get("accuracy_mean", metrics.get("accuracy", 0)),
                "Precision": metrics.get("precision_mean", metrics.get("precision", 0)),
                "Recall": metrics.get("recall_mean", metrics.get("recall", 0)),
            })

        df = pd.DataFrame(rows).sort_values("F1-Score", ascending=False)
        df["Supera Benchmark (62.2%)"] = df["F1-Score"] > 0.622
        return df.reset_index(drop=True)

    # ------------------------------------------------------------------
    # Clustering no supervisado (segmentación de suscriptores)
    # ------------------------------------------------------------------
    @staticmethod
    def evaluate_clustering(X: pd.DataFrame, labels) -> dict:
        """
        Métricas para el modelo de segmentación de suscriptores.

        Args:
            X      : Features de los suscriptores.
            labels : Etiquetas de cluster asignadas por K-Means.

        Returns:
            dict con silhouette_score (rango: -1 a 1, mayor es mejor).
        """
        score = silhouette_score(X, labels)
        return {
            "silhouette_score": round(float(score), 4),
            "n_clusters": len(set(labels)),
            "interpretation": (
                "Excelente" if score > 0.7 else
                "Buena" if score > 0.5 else
                "Aceptable" if score > 0.25 else
                "Débil"
            ),
        }
