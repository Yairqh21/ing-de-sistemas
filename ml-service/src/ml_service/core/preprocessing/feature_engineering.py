import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


# ---------------------------------------------------------------------------
# Columnas del dataset UCI Bank Marketing
# ---------------------------------------------------------------------------
NUMERIC_FEATURES = [
    "age", "balance", "duration", "campaign", "pdays", "previous"
]

CATEGORICAL_FEATURES = [
    "job", "marital", "education", "default",
    "housing", "loan", "contact", "month", "poutcome"
]

TARGET_COLUMN = "y"


class FeatureEngineer:
    """
    Pipeline de transformación de datos crudos a features listas para el modelo.

    Maneja el dataset UCI Bank Marketing y, en producción, los registros reales
    de la agencia (tasa de clics y tasa de conversión de campañas de email).

    Pasos:
        1. Ingeniería de features derivadas (contact_ratio, is_repeat, etc.)
        2. Encoding de variables categóricas (OneHotEncoder)
        3. Normalización de variables numéricas (StandardScaler)
    """

    def __init__(self):
        self._preprocessor: ColumnTransformer | None = None
        self._is_fitted: bool = False

    # ------------------------------------------------------------------
    # Ingeniería de features derivadas
    # ------------------------------------------------------------------
    def _create_derived_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Crea features nuevas a partir de las columnas originales del dataset.

        Features creadas:
        - contact_ratio : intensidad de contacto en la campaña actual
        - days_since_contact : días desde el último contacto (999 si nunca)
        - is_repeat_customer : 1 si fue contactado en campañas previas
        - month_sin / month_cos : encoding cíclico del mes (evita saltos Jan→Dec)
        - high_balance : 1 si el balance está sobre el percentil 75
        """
        df = df.copy()

        # Ratio de contacto en la campaña
        df["contact_ratio"] = df["campaign"] / (df["previous"] + 1)

        # Días desde el último contacto previo (pdays = -1 si nunca fue contactado)
        df["days_since_contact"] = df["pdays"].apply(
            lambda x: 999 if x == -1 else x
        )

        # Cliente recurrente (contactado en campañas anteriores)
        df["is_repeat_customer"] = (df["previous"] > 0).astype(int)

        # Encoding cíclico del mes para capturar estacionalidad
        month_map = {
            "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
            "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
        }
        month_num = df["month"].map(month_map).fillna(1).astype(int)
        df["month_sin"] = np.sin(2 * np.pi * month_num / 12)
        df["month_cos"] = np.cos(2 * np.pi * month_num / 12)

        # Balance alto (por encima del percentil 75 del conjunto)
        p75 = df["balance"].quantile(0.75)
        df["high_balance"] = (df["balance"] > p75).astype(int)

        return df

    # ------------------------------------------------------------------
    # Construcción del preprocessor de sklearn
    # ------------------------------------------------------------------
    def _build_preprocessor(self) -> ColumnTransformer:
        """Construye el ColumnTransformer con los pasos de transformación."""
        numeric_cols = NUMERIC_FEATURES + [
            "contact_ratio", "days_since_contact",
            "is_repeat_customer", "high_balance",
            "month_sin", "month_cos",
        ]

        return ColumnTransformer(
            transformers=[
                ("num", StandardScaler(), numeric_cols),
                ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                 CATEGORICAL_FEATURES),
            ],
            remainder="drop",
        )

    # ------------------------------------------------------------------
    # API pública
    # ------------------------------------------------------------------
    def fit_transform(self, df: pd.DataFrame) -> tuple[np.ndarray, pd.Series]:
        """
        Ajusta el pipeline con los datos de entrenamiento y los transforma.

        Args:
            df: DataFrame con las columnas del dataset UCI Bank Marketing.
                Debe incluir la columna objetivo 'y'.

        Returns:
            Tuple (X_transformed, y) listos para entrenar el modelo.
        """
        df = self._create_derived_features(df)

        # Codificar target: yes→1, no→0
        y = (df[TARGET_COLUMN].str.lower() == "yes").astype(int)

        self._preprocessor = self._build_preprocessor()
        X = self._preprocessor.fit_transform(df)
        self._is_fitted = True
        return X, y

    def transform(self, df: pd.DataFrame) -> np.ndarray:
        """
        Transforma nuevos datos usando el preprocessor ya ajustado.

        Args:
            df: DataFrame con las mismas columnas que los datos de entrenamiento.

        Returns:
            Array numpy con las features transformadas.
        """
        if not self._is_fitted:
            raise RuntimeError(
                "El FeatureEngineer no ha sido ajustado. "
                "Llama primero a fit_transform()."
            )
        df = self._create_derived_features(df)
        return self._preprocessor.transform(df)

    def get_feature_names(self) -> list[str]:
        """Devuelve los nombres de todas las features después de la transformación."""
        if not self._is_fitted:
            return []
        return list(self._preprocessor.get_feature_names_out())
