# Despliegue en Producción — Guía Rápida

Esta carpeta contiene **todo lo que va al servidor**. El servidor **no compila nada**; solo descarga las imágenes pre-construidas por GitHub Actions y las levanta con Compose.

---

## Flujo General

```
Tu máquina local  →  git push  →  GitHub Actions  →  GHCR (imágenes)
                                                           ↓
                                               Servidor (docker pull + up)
```

---

## 1. Configurar el Repositorio en GitHub (solo una vez)

### Secrets necesarios
En tu repositorio → **Settings → Secrets and variables → Actions**, crea los siguientes:

| Secret | Valor |
|---|---|
| `VITE_API_URL` | URL pública de tu backend (ej. `https://api.tu-dominio.com`) |

> El `GITHUB_TOKEN` para subir imágenes a GHCR es automático, no lo necesitas crear.

### Hacer las imágenes públicas (para no necesitar login en el servidor)
En GitHub → tu perfil → **Packages** → elige el paquete → **Package settings** → cambia visibilidad a **Public**.

---

## 2. Preparar el Servidor (solo una vez)

### Instalar Docker
```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# Cierra sesión y vuelve a entrar
```

### Copiar los archivos de esta carpeta al servidor
```bash
scp -r servidor-deploy/ usuario@ip-del-servidor:/opt/deploy/
```

### Crear el .env en el servidor
```bash
cd /opt/deploy
cp .env.example .env
nano .env   # rellena los valores reales
```

---

## 3. Desplegar (cada vez que hagas push)

```bash
cd /opt/deploy
./deploy.sh
```

El script hace automáticamente:
1. `docker pull` de las imágenes más recientes desde GHCR
2. `docker compose up -d` para levantar/reemplazar los contenedores
3. `docker image prune` para limpiar imágenes antiguas

---

## 4. Comandos útiles en el servidor

```bash
# Ver logs del backend
docker logs gc_backend -f

# Ver logs del frontend
docker logs gc_frontend -f

# Correr migraciones de Laravel
docker exec gc_backend php artisan migrate --force

# Apagar todo
docker compose -f docker-compose.prod.yml down
```

---

## Estructura de los workflows de CI

| Archivo | Qué hace | Cuándo se dispara |
|---|---|---|
| `.github/workflows/backend.yml` | Construye y publica `gc-backend` a GHCR | Push a `main` o `develop` con cambios en `gc-backend/` |
| `.github/workflows/frontend.yml` | Construye y publica `gc-frontend` a GHCR | Push a `main` o `develop` con cambios en `gc-frontend/` |
