#!/usr/bin/env bash

set -e

echo "🚀 Creando estructura de ml-service..."

# ============================================================
# Directorio principal del código
# ============================================================

mkdir -p src/ml_service

# API
mkdir -p src/ml_service/api/endpoints

# Core
mkdir -p src/ml_service/core/models
mkdir -p src/ml_service/core/features
mkdir -p src/ml_service/core/preprocessing
mkdir -p src/ml_service/core/training
mkdir -p src/ml_service/core/services

# Infraestructura
mkdir -p src/ml_service/infra/repositories

# Configuración
mkdir -p src/ml_service/config

# ============================================================
# Training
# ============================================================

mkdir -p training/datasets

mkdir -p training/segmentation
mkdir -p training/prediction

# ============================================================
# Modelos entrenados
# ============================================================

mkdir -p models/segmentation
mkdir -p models/prediction

# ============================================================
# Experimentación
# ============================================================

mkdir -p notebooks

# ============================================================
# Tests
# ============================================================

mkdir -p tests/unit
mkdir -p tests/integration
mkdir -p tests/fixtures

# ============================================================
# __init__.py
# ============================================================

touch src/ml_service/__init__.py

touch src/ml_service/api/__init__.py
touch src/ml_service/api/endpoints/__init__.py

touch src/ml_service/core/__init__.py
touch src/ml_service/core/models/__init__.py
touch src/ml_service/core/features/__init__.py
touch src/ml_service/core/preprocessing/__init__.py
touch src/ml_service/core/training/__init__.py
touch src/ml_service/core/services/__init__.py

touch src/ml_service/infra/__init__.py
touch src/ml_service/infra/repositories/__init__.py

touch src/ml_service/config/__init__.py

# ============================================================
# Archivos principales
# ============================================================

touch src/ml_service/main.py

touch src/ml_service/api/routes.py

touch src/ml_service/api/endpoints/health.py
touch src/ml_service/api/endpoints/segmentation.py
touch src/ml_service/api/endpoints/prediction.py
touch src/ml_service/api/endpoints/text_optimization.py
touch src/ml_service/api/endpoints/training.py

# ============================================================
# Modelos ML
# ============================================================

touch src/ml_service/core/models/segmenter.py
touch src/ml_service/core/models/predictor.py
touch src/ml_service/core/models/text_optimizer.py

# ============================================================
# Features
# ============================================================

touch src/ml_service/core/features/customer_features.py
touch src/ml_service/core/features/campaign_features.py
touch src/ml_service/core/features/email_features.py

# ============================================================
# Preprocesamiento
# ============================================================

touch src/ml_service/core/preprocessing/feature_engineering.py
touch src/ml_service/core/preprocessing/text_cleaner.py

# ============================================================
# Training
# ============================================================

touch src/ml_service/core/training/segmentation_pipeline.py
touch src/ml_service/core/training/prediction_pipeline.py
touch src/ml_service/core/training/evaluator.py

# ============================================================
# Services
# ============================================================

touch src/ml_service/core/services/segmentation_service.py
touch src/ml_service/core/services/prediction_service.py
touch src/ml_service/core/services/content_service.py

# ============================================================
# Infraestructura
# ============================================================

touch src/ml_service/infra/database.py
touch src/ml_service/infra/redis.py
touch src/ml_service/infra/model_registry.py

touch src/ml_service/infra/repositories/customer_repository.py
touch src/ml_service/infra/repositories/campaign_repository.py
touch src/ml_service/infra/repositories/event_repository.py

# ============================================================
# Configuración
# ============================================================

touch src/ml_service/config/settings.py

# ============================================================
# Training scripts
# ============================================================

touch training/segmentation/train.py
touch training/segmentation/evaluate.py

touch training/prediction/train.py
touch training/prediction/evaluate.py

# ============================================================
# Tests
# ============================================================

touch tests/unit/test_segmentation.py
touch tests/unit/test_prediction.py
touch tests/unit/test_features.py

touch tests/integration/test_api.py

# ============================================================
# Configuración adicional
# ============================================================

touch .env.example
touch Dockerfile
touch docker-compose.yml

echo ""
echo "✅ Estructura creada correctamente."
echo ""
echo "📁 Estructura:"
find . -not -path './.venv/*' -not -path './.git/*' -print