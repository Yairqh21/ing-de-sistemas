# Utilizar imagen oficial de Python 3.12 ligera
FROM python:3.12-slim

# Evitar que Python escriba archivos .pyc en el disco y activar salida sin buffer
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Hugging Face Spaces corre en el puerto 7860 por defecto
ENV PORT=7860
EXPOSE 7860

# Crear un usuario sin privilegios (Requisito de seguridad de Hugging Face Spaces)
RUN useradd -m -u 1000 user
USER user
ENV HOME=/home/user \
	PATH=/home/user/.local/bin:$PATH

# Establecer el directorio de trabajo
WORKDIR $HOME/app

# Copiar archivos de configuración de dependencias (para aprovechar caché de Docker)
COPY --chown=user pyproject.toml ./

# Instalar 'uv' (el instalador de paquetes rápido que usa tu proyecto)
RUN pip install --no-cache-dir uv

# Instalar dependencias del sistema y del proyecto (usando uv pip)
RUN uv pip install --system --no-cache -r pyproject.toml

# Copiar el resto del código del microservicio
COPY --chown=user . .

# Modificar el PYTHONPATH para que encuentre la carpeta src
ENV PYTHONPATH=$HOME/app/src

# Comando de inicio usando Uvicorn, escuchando en el puerto 7860
CMD ["uvicorn", "ml_service.main:app", "--host", "0.0.0.0", "--port", "7860"]
