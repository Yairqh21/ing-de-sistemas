# Utilizar imagen oficial de Python 3.12 ligera
FROM python:3.12-slim

# Evitar que Python escriba archivos .pyc en el disco y activar salida sin buffer
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Puerto por defecto (7860 para compatibilidad)
ENV PORT=7860
EXPOSE 7860

# Establecer el directorio de trabajo
WORKDIR /app

# Copiar configuración e instalar dependencias COMO ROOT para escribir en /usr/local
COPY pyproject.toml ./
RUN pip install --no-cache-dir uv
RUN uv pip install --system --no-cache -r pyproject.toml

# Copiar el resto del código del microservicio
COPY . .

# Crear un usuario sin privilegios y darle propiedad de /app
RUN useradd -m -u 1000 user && \
    chown -R user:user /app

# Cambiar al usuario sin privilegios por seguridad
USER user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PYTHONPATH=/app/src

# Comando de inicio usando Uvicorn
CMD ["uvicorn", "ml_service.main:app", "--host", "0.0.0.0", "--port", "7860"]
