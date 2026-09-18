#!/usr/bin/env bash
# ==============================================================================
# deploy.sh — Script de despliegue para el servidor de producción
#
# USO:
#   chmod +x deploy.sh
#   ./deploy.sh
#
# REQUISITOS:
#   - Docker instalado y corriendo
#   - El archivo .env en el mismo directorio que este script
#   - Haber iniciado sesión en GHCR al menos una vez:
#       echo $CR_PAT | docker login ghcr.io -u yairqh21 --password-stdin
# ==============================================================================
set -euo pipefail

# ---------- Configuración ----------
COMPOSE_FILE="$(dirname "$0")/docker-compose.prod.yml"
REGISTRY="ghcr.io"
OWNER="yairqh21"

# ---------- Colores para mensajes ----------
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # Sin color

log()  { echo -e "${GREEN}[DEPLOY]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC}  $*"; }
fail() { echo -e "${RED}[ERROR]${NC} $*" >&2; exit 1; }

# ---------- Validaciones previas ----------
command -v docker >/dev/null 2>&1 || fail "Docker no está instalado."
[ -f "$(dirname "$0")/.env" ] || fail "Falta el archivo .env en el directorio servidor-deploy/. Cópialo del .env.example y edítalo."

# ---------- Pull de las nuevas imágenes ----------
log "Descargando las últimas imágenes desde GHCR..."
docker pull ${REGISTRY}/${OWNER}/gc-backend:latest
docker pull ${REGISTRY}/${OWNER}/gc-frontend:latest
docker pull ${REGISTRY}/${OWNER}/gc-ml-service:latest

# ---------- Levantar servicios ----------
log "Levantando servicios con Compose..."
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans

# ---------- Migraciones de Base de Datos ----------
log "Ejecutando migraciones de base de datos..."
# Esperar un par de segundos para que MySQL esté listo
sleep 5
docker compose -f "$COMPOSE_FILE" exec -T backend php artisan migrate --force
docker compose -f "$COMPOSE_FILE" exec -T backend php artisan optimize:clear
docker compose -f "$COMPOSE_FILE" exec -T backend php artisan storage:link || true

# ---------- Limpieza de imágenes antiguas ----------
log "Limpiando imágenes sin usar..."
docker image prune -f

# ---------- Estado final ----------
log "Despliegue completado. Estado de los contenedores:"
docker compose -f "$COMPOSE_FILE" ps
