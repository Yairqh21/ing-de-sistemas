from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from ml_service.api.routes import api_router
from ml_service.config.settings import get_settings

settings = get_settings()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="0.1.0",
    description="Microservicio de Machine Learning para Segmentación y Predicción",
)

# Set all CORS enabled origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the allowed origins (e.g., Laravel backend IP)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

if __name__ == "__main__":
    import uvicorn
import utils.transport
import utils.session
    # This block allows running with: python -m ml_service.main
    uvicorn.run("ml_service.main:app", host="0.0.0.0", port=8000, reload=True)