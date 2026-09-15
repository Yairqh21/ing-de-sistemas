"""
Script EDA — Segmentación RFM y K-Means (Online Retail II)
================================================================
Ejecutar con:
    uv run python notebooks/02_eda_segmentation_rfm.py

Genera:
    - Limpieza de datos (Retail)
    - Cálculo de métricas RFM
    - Análisis del Codo y Silhouette Score para buscar k ideal
"""

import sys
from pathlib import Path
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
import datetime as dt

# Añadir el src al path para importar módulos si fuera necesario
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "src"))

DATASET_PATH = Path(__file__).resolve().parent.parent / "training" / "datasets" / "online_retail_ii" / "online_retail_II.xlsx"

print("=" * 70)
print("  EDA — Segmentación RFM y Clustering (Online Retail II)")
print("  Tesis: Sistema web con ML para campañas digitales — Lima 2026")
print("=" * 70)

if not DATASET_PATH.exists():
    print(f"❌ Error: Dataset no encontrado en {DATASET_PATH}")
    sys.exit(1)

print("\n⏳ Cargando dataset (esto puede tardar unos segundos)...")
# Usamos el sheet 1 (Año 2009-2010). Hay dos sheets, pero uno basta para EDA.
df = pd.read_excel(DATASET_PATH, sheet_name="Year 2009-2010")
print(f"✅ Dataset cargado: {len(df):,} filas")

# ---------------------------------------------------------------------------
# 1. Limpieza de Datos
# ---------------------------------------------------------------------------
print("\n🧹 LIMPIEZA DE DATOS:")
original_len = len(df)

# Eliminar nulos en CustomerID
df.dropna(subset=['Customer ID'], inplace=True)
df['Customer ID'] = df['Customer ID'].astype(int)

# Eliminar devoluciones (Invoices que empiezan con C)
df = df[~df['Invoice'].astype(str).str.contains('C')]

# Eliminar precios y cantidades negativas o cero
df = df[(df['Quantity'] > 0) & (df['Price'] > 0)]

print(f"  Filas tras limpieza: {len(df):,} (retenidas {len(df)/original_len*100:.1f}%)")

# ---------------------------------------------------------------------------
# 2. Cálculo de RFM
# ---------------------------------------------------------------------------
print("\n📊 CÁLCULO RFM (Recency, Frequency, Monetary):")
# Total Price per row
df['TotalPrice'] = df['Quantity'] * df['Price']

# Fecha de referencia para Recency (1 día después de la última compra)
snapshot_date = df['InvoiceDate'].max() + dt.timedelta(days=1)

# Agrupar por cliente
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

print(f"  Total de clientes únicos identificados: {len(rfm):,}")
print("\n  Estadísticas RFM:")
print(rfm.describe().round(2).to_string())

# ---------------------------------------------------------------------------
# 3. K-Means y Búsqueda de K óptima
# ---------------------------------------------------------------------------
print("\n" + "=" * 70)
print("  BÚSQUEDA DEL NÚMERO ÓPTIMO DE CLUSTERS (k)")
print("=" * 70)

# K-Means es sensible a outliers y escala.
# 1. Aplicamos logaritmo para manejar el sesgo (Right-skewed)
rfm_log = np.log1p(rfm)

# 2. Estandarizamos
scaler = StandardScaler()
rfm_scaled = scaler.fit_transform(rfm_log)

inertias = []
silhouettes = []
k_range = range(2, 7)

print("  Evaluando k desde 2 hasta 6...")
for k in k_range:
    kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
    kmeans.fit(rfm_scaled)
    inertias.append(kmeans.inertia_)
    
    # Silhouette score: mide cuán similar es un objeto a su propio cluster vs otros (1=mejor)
    score = silhouette_score(rfm_scaled, kmeans.labels_)
    silhouettes.append(score)
    print(f"    k={k}: Silhouette Score = {score:.4f} | Inertia = {kmeans.inertia_:,.0f}")

best_k = k_range[np.argmax(silhouettes)]
print(f"\n✅ El mejor k según Silhouette Score es: {best_k}")

# ---------------------------------------------------------------------------
# 4. Análisis del K óptimo
# ---------------------------------------------------------------------------
print(f"\n🔍 PERFIL DE LOS {best_k} CLUSTERS:")
kmeans = KMeans(n_clusters=best_k, random_state=42, n_init=10)
rfm['Cluster'] = kmeans.fit_predict(rfm_scaled)

# Agrupamos por cluster para ver promedios
cluster_summary = rfm.groupby('Cluster').agg({
    'Recency': 'mean',
    'Frequency': 'mean',
    'Monetary': ['mean', 'count']
}).round(1)

cluster_summary.columns = ['Recency_Mean', 'Frequency_Mean', 'Monetary_Mean', 'Customer_Count']
print(cluster_summary.to_string())

print("\n💡 INTERPRETACIÓN PROPUESTA PARA AGENCIA DIGITAL:")
print("  - Los clientes de alta frecuencia y monetary son los 'VIP / Top'.")
print("  - Los clientes con alta recency (mucho tiempo sin interactuar) son 'Dormidos / En Riesgo'.")
print("  - Los intermedios son 'Regulares / Esporádicos'.")
print("\nSiguiente paso: Implementar segmentation_pipeline.py con K-Means")
print("=" * 70)
