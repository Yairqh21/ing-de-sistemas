"""
Script EDA — Análisis Exploratorio del Dataset UCI Bank Marketing
================================================================
Ejecutar con:
    uv run python notebooks/01_eda_bank_marketing.py

Genera:
    - Reporte de distribución de clases
    - Correlación de features con la variable objetivo
    - Detección de desbalanceo
    - Tabla de estadísticas descriptivas
"""

import sys
from pathlib import Path

# Añadir el src al path para importar módulos del proyecto
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

import pandas as pd
import numpy as np

# ---------------------------------------------------------------------------
# 1. Cargar dataset
# ---------------------------------------------------------------------------
DATASET_PATH = Path(__file__).resolve().parent.parent / "training" / "datasets" / "bank_marketing" / "bank-full.csv"

print("=" * 65)
print("  EDA — UCI Bank Marketing Dataset")
print("  Tesis: Sistema web con ML para campañas digitales — Lima 2026")
print("=" * 65)

df = pd.read_csv(DATASET_PATH, sep=";", quotechar='"')
print(f"\n✅ Dataset cargado: {len(df):,} filas × {len(df.columns)} columnas")

# ---------------------------------------------------------------------------
# 2. Vista general
# ---------------------------------------------------------------------------
print("\n📋 COLUMNAS Y TIPOS:")
print(df.dtypes.to_string())

print("\n📊 ESTADÍSTICAS DESCRIPTIVAS (variables numéricas):")
print(df.describe().round(2).to_string())

print("\n❓ VALORES NULOS:")
nulls = df.isnull().sum()
print(nulls[nulls > 0] if nulls.any() else "  Ningún valor nulo ✅")

# ---------------------------------------------------------------------------
# 3. Distribución de la variable objetivo (CRÍTICO para entender desbalanceo)
# ---------------------------------------------------------------------------
print("\n" + "=" * 65)
print("  VARIABLE OBJETIVO: y (conversión)")
print("=" * 65)

target_dist = df["y"].value_counts()
target_pct = df["y"].value_counts(normalize=True) * 100

print(f"\n  No convirtió (no): {target_dist['no']:,} registros ({target_pct['no']:.1f}%)")
print(f"  Convirtió   (yes): {target_dist['yes']:,} registros ({target_pct['yes']:.1f}%)")
print(f"\n  ⚠️  Ratio de desbalanceo: {target_dist['no'] / target_dist['yes']:.1f}:1")
print("  → Se aplicará SMOTE en el entrenamiento para balancear clases.")

# ---------------------------------------------------------------------------
# 4. Análisis de features categóricas vs. conversión
# ---------------------------------------------------------------------------
print("\n" + "=" * 65)
print("  TASA DE CONVERSIÓN POR FEATURE CATEGÓRICA")
print("=" * 65)

categorical_cols = ["job", "marital", "education", "contact", "month", "poutcome"]

for col in categorical_cols:
    conv_rate = (
        df.groupby(col)["y"]
        .apply(lambda x: (x == "yes").sum() / len(x) * 100)
        .sort_values(ascending=False)
    )
    print(f"\n  {col.upper()}:")
    for cat, rate in conv_rate.items():
        bar = "█" * int(rate / 2)
        print(f"    {cat:<20} {rate:5.1f}%  {bar}")

# ---------------------------------------------------------------------------
# 5. Análisis de features numéricas vs. conversión
# ---------------------------------------------------------------------------
print("\n" + "=" * 65)
print("  MEDIAS POR VARIABLE OBJETIVO (numérico)")
print("=" * 65)

numeric_cols = ["age", "balance", "duration", "campaign", "pdays", "previous"]
means_by_target = df.groupby("y")[numeric_cols].mean().round(2)
print(means_by_target.to_string())

print("\n  💡 Insight: 'duration' (tiempo en llamada) tiene alta correlación con")
print("     conversión. En email marketing → equivale a 'tiempo de lectura'.")

# ---------------------------------------------------------------------------
# 6. Features derivadas (preview de lo que creará FeatureEngineer)
# ---------------------------------------------------------------------------
print("\n" + "=" * 65)
print("  FEATURES DERIVADAS — Preview")
print("=" * 65)

df["contact_ratio"] = df["campaign"] / (df["previous"] + 1)
df["days_since_contact"] = df["pdays"].apply(lambda x: 999 if x == -1 else x)
df["is_repeat_customer"] = (df["previous"] > 0).astype(int)
p75 = df["balance"].quantile(0.75)
df["high_balance"] = (df["balance"] > p75).astype(int)

derived = ["contact_ratio", "days_since_contact", "is_repeat_customer", "high_balance"]
print(f"\n  Features derivadas creadas: {derived}")

conv_rate_derived = df.groupby("is_repeat_customer")["y"].apply(
    lambda x: (x == "yes").sum() / len(x) * 100
)
print(f"\n  Tasa de conversión por is_repeat_customer:")
for val, rate in conv_rate_derived.items():
    label = "Cliente nuevo    " if val == 0 else "Cliente repetido "
    print(f"    {label}: {rate:.1f}%")

# ---------------------------------------------------------------------------
# 7. Resumen para el entrenamiento
# ---------------------------------------------------------------------------
print("\n" + "=" * 65)
print("  RESUMEN PARA EL ENTRENAMIENTO")
print("=" * 65)
print(f"""
  Dataset      : UCI Bank Marketing — bank-full.csv
  Registros    : {len(df):,}
  Features     : {len(df.columns) - 1} originales + 6 derivadas = {len(df.columns) + 5} total
  Target       : y (yes=1 / no=0)
  Desbalanceo  : {target_pct['no']:.0f}% negativo vs {target_pct['yes']:.0f}% positivo
  Acción       : Aplicar SMOTE antes del entrenamiento

  Benchmark (Paulo et al. [35]):
  ├─ Random Forest  : F1 ≈ 62.2% | Accuracy ≈ 62.4%
  └─ Naive Bayes    : Accuracy ≈ 32% (baseline a superar)

  Siguiente paso: POST /training/prediction/retrain
""")
print("=" * 65)
