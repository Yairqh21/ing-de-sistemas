#!/usr/bin/env bash
# ==============================================================================
# setup-servidor.sh — Prepara el servidor de producción desde tu PC local
#
# USO (desde Git Bash o WSL en Windows, o terminal en Linux/Mac):
#   chmod +x setup-servidor.sh
#   ./setup-servidor.sh
#
# REQUISITOS EN TU PC LOCAL:
#   - ssh y scp instalados (vienen con Git Bash en Windows)
#   - Acceso SSH al servidor (usuario + contraseña o clave .pem/.ppk)
# ==============================================================================
set -euo pipefail

# ---------- Colores ----------
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
BOLD='\033[1m'
NC='\033[0m'

log()     { echo -e "${GREEN}[✔]${NC} $*"; }
info()    { echo -e "${CYAN}[…]${NC} $*"; }
warn()    { echo -e "${YELLOW}[!]${NC} $*"; }
fail()    { echo -e "${RED}[✘] ERROR:${NC} $*" >&2; exit 1; }
titulo()  { echo -e "\n${BOLD}${CYAN}══════════════════════════════════════${NC}"; \
            echo -e "${BOLD}${CYAN}  $*${NC}"; \
            echo -e "${BOLD}${CYAN}══════════════════════════════════════${NC}\n"; }

# ---------- Directorio de este script ----------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# ==============================================================================
titulo "SETUP DE SERVIDOR — FoxMailer"
# ==============================================================================

# ---------- Datos del servidor ----------
echo -e "${BOLD}Ingresa los datos de tu servidor:${NC}"
read -rp "  → IP o dominio del servidor (ej: 123.45.67.89): " SERVER_HOST
read -rp "  → Usuario SSH               (ej: ubuntu / root): " SERVER_USER
read -rp "  → Puerto SSH                [Enter = 22]:        " SERVER_PORT
SERVER_PORT="${SERVER_PORT:-22}"

# ¿Usa clave .pem o contraseña?
echo ""
echo -e "${BOLD}¿Cómo te conectas al servidor?${NC}"
echo "  1) Clave SSH (.pem / .ppk)"
echo "  2) Contraseña"
read -rp "  → Opción [1/2]: " AUTH_OPTION

SSH_OPTS="-p ${SERVER_PORT} -o StrictHostKeyChecking=no"
SCP_OPTS="-P ${SERVER_PORT} -o StrictHostKeyChecking=no"

if [[ "$AUTH_OPTION" == "1" ]]; then
  read -rp "  → Ruta a tu clave (ej: ~/.ssh/mi-clave.pem): " KEY_PATH
  KEY_PATH="${KEY_PATH/#\~/$HOME}"
  [[ -f "$KEY_PATH" ]] || fail "No se encontró la clave en: $KEY_PATH"
  SSH_OPTS="$SSH_OPTS -i $KEY_PATH"
  SCP_OPTS="$SCP_OPTS -i $KEY_PATH"
  SSH_CMD="ssh $SSH_OPTS ${SERVER_USER}@${SERVER_HOST}"
else
  warn "Usarás contraseña. Se te pedirá en cada paso de SSH/SCP."
  SSH_CMD="ssh $SSH_OPTS ${SERVER_USER}@${SERVER_HOST}"
fi

# ---------- Verificar conexión al servidor ----------
info "Verificando conexión con el servidor..."
$SSH_CMD "echo '  Conexión exitosa con el servidor'" \
  || fail "No se pudo conectar a ${SERVER_USER}@${SERVER_HOST}. Verifica los datos."
log "Conexión OK"

# ==============================================================================
titulo "MÉTODO DE DESPLIEGUE"
# ==============================================================================
echo -e "${BOLD}¿Cómo deseas enviar los archivos al servidor?${NC}"
echo "  1) Desde mi PC (SCP)      — Copia directa, no necesita nada extra en el servidor"
echo "  2) Clonar desde GitHub    — El servidor descarga el repo directamente"
echo ""
read -rp "  → Opción [1/2]: " DEPLOY_METHOD

DEPLOY_DIR="/opt/deploy"

# ==============================================================================
if [[ "$DEPLOY_METHOD" == "1" ]]; then
# ==============================================================================
  titulo "MÉTODO 1 — Copiar archivos desde tu PC"

  info "Creando directorio ${DEPLOY_DIR} en el servidor..."
  $SSH_CMD "mkdir -p ${DEPLOY_DIR}"
  log "Directorio creado"

  info "Copiando archivos de servidor-deploy/ → servidor:${DEPLOY_DIR}/ ..."
  scp $SCP_OPTS -r "${SCRIPT_DIR}/." "${SERVER_USER}@${SERVER_HOST}:${DEPLOY_DIR}/"
  log "Archivos copiados correctamente"

# ==============================================================================
elif [[ "$DEPLOY_METHOD" == "2" ]]; then
# ==============================================================================
  titulo "MÉTODO 2 — Clonar repositorio desde GitHub"

  REPO_URL="https://github.com/Yairqh21/ing-de-sistemas.git"
  read -rp "  → Rama a clonar [Enter = develop]: " BRANCH
  BRANCH="${BRANCH:-develop}"

  info "Instalando git en el servidor si no existe..."
  $SSH_CMD "command -v git >/dev/null 2>&1 || (apt-get update -qq && apt-get install -y -qq git)"
  log "git disponible"

  info "Clonando ${REPO_URL} (rama: ${BRANCH}) en ${DEPLOY_DIR}..."
  $SSH_CMD "
    if [ -d '${DEPLOY_DIR}/.git' ]; then
      echo '  Repo ya existe, haciendo pull...'
      cd ${DEPLOY_DIR} && git fetch origin ${BRANCH} && git reset --hard origin/${BRANCH}
    else
      git clone -b ${BRANCH} ${REPO_URL} ${DEPLOY_DIR}
    fi
  "
  log "Repositorio listo"

  # Mover servidor-deploy al nivel raíz para que sea el directorio de trabajo
  $SSH_CMD "
    if [ -d '${DEPLOY_DIR}/servidor-deploy' ]; then
      cp -r ${DEPLOY_DIR}/servidor-deploy/. ${DEPLOY_DIR}/
    fi
  "

else
  fail "Opción no válida. Elige 1 o 2."
fi

# ==============================================================================
titulo "INSTALACIÓN DE DOCKER EN EL SERVIDOR"
# ==============================================================================
info "Verificando si Docker está instalado..."
DOCKER_INSTALLED=$($SSH_CMD "command -v docker >/dev/null 2>&1 && echo yes || echo no")

if [[ "$DOCKER_INSTALLED" == "no" ]]; then
  warn "Docker no está instalado. Instalando ahora (puede tardar ~2 min)..."
  $SSH_CMD "
    set -e
    curl -fsSL https://get.docker.com | sh
    usermod -aG docker ${SERVER_USER}
    echo 'Docker instalado correctamente'
  "
  log "Docker instalado"
else
  log "Docker ya está instalado"
fi

# ==============================================================================
titulo "CONFIGURACIÓN DEL ARCHIVO .env"
# ==============================================================================
info "Verificando si ya existe el .env en el servidor..."
ENV_EXISTS=$($SSH_CMD "[ -f '${DEPLOY_DIR}/.env' ] && echo yes || echo no")

if [[ "$ENV_EXISTS" == "yes" ]]; then
  warn ".env ya existe en el servidor. No se sobreescribirá."
else
  info "Creando .env a partir de .env.example..."
  $SSH_CMD "cp ${DEPLOY_DIR}/.env.example ${DEPLOY_DIR}/.env"
  warn "IMPORTANTE: Debes editar el .env manualmente con tus datos reales."
  warn "Ejecuta en el servidor: nano ${DEPLOY_DIR}/.env"
fi

# ==============================================================================
titulo "CONFIGURACIÓN DE MEMORIA SWAP (PARA IA)"
# ==============================================================================
info "Verificando si ya existe memoria Swap..."
SWAP_EXISTS=$($SSH_CMD "swapon --show | wc -l")

if [[ "$SWAP_EXISTS" -gt 0 ]]; then
  log "La memoria Swap ya está configurada."
else
  warn "No se detectó memoria Swap. Creando 2GB de Swap para los modelos de IA..."
  $SSH_CMD "
    set -e
    fallocate -l 2G /swapfile
    chmod 600 /swapfile
    mkswap /swapfile
    swapon /swapfile
    echo '/swapfile none swap sw 0 0' >> /etc/fstab
    echo 'Swap de 2GB creada y habilitada permanentemente.'
  "
  log "Memoria Swap de 2GB configurada con éxito"
fi

# ==============================================================================
titulo "PERMISOS DEL SCRIPT DE DEPLOY"
# ==============================================================================
$SSH_CMD "chmod +x ${DEPLOY_DIR}/deploy.sh"
log "deploy.sh tiene permisos de ejecución"

# ==============================================================================
titulo "RESUMEN FINAL"
# ==============================================================================
log "Archivos en el servidor:"
$SSH_CMD "ls -la ${DEPLOY_DIR}/"

echo ""
echo -e "${BOLD}${GREEN}¡Setup completado!${NC}"
echo ""
echo -e "Próximos pasos en el servidor:"
echo -e "  ${CYAN}ssh ${SERVER_USER}@${SERVER_HOST} -p ${SERVER_PORT}${NC}"
echo -e "  ${CYAN}nano ${DEPLOY_DIR}/.env${NC}       ← Rellena tus credenciales reales"
echo -e "  ${CYAN}cd ${DEPLOY_DIR} && ./deploy.sh${NC} ← Despliega la aplicación"
echo ""
