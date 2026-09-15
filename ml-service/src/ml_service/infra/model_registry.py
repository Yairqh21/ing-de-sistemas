import mlflow
from ml_service.config.settings import get_settings

settings = get_settings()

class ModelRegistry:
    """
    Clase para interactuar con MLflow para el registro y carga de modelos.
    """
    def __init__(self):
        mlflow.set_tracking_uri(settings.MLFLOW_TRACKING_URI)
        
    def log_model(self, model, model_name: str, metrics: dict = None, params: dict = None):
        """
        Registra un modelo entrenado en MLflow junto con sus métricas y parámetros.
        """
        mlflow.set_experiment(model_name)
        with mlflow.start_run():
            if params:
                mlflow.log_params(params)
            if metrics:
                mlflow.log_metrics(metrics)
            
            # Asumiendo modelos de scikit-learn por defecto
            mlflow.sklearn.log_model(model, "model", registered_model_name=model_name)
            
    def load_model(self, model_name: str, version: str = "latest"):
        """
        Carga un modelo registrado desde MLflow.
        """
        model_uri = f"models:/{model_name}/{version}"
        return mlflow.sklearn.load_model(model_uri)
