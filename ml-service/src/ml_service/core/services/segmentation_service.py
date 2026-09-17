import time
import json
import logging
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from ml_service.api.schemas.segmentation import SegmentationRequest, SegmentResult, SegmentationResponse
from ml_service.core.models.segmenter import SegmenterModel

logger = logging.getLogger(__name__)

# Instancia singleton del modelo
_model_instance: SegmenterModel | None = None

def _get_model() -> SegmenterModel:
    global _model_instance
    if _model_instance is None:
        _model_instance = SegmenterModel()
    return _model_instance

class SegmentationService:
    def __init__(self, db: Session = None):
        self.db = db
        self.model = _get_model()
        
        # Mapeo de clusters a nombres amigables para negocio
        # Basado en los centroides reales aprendidos por K-Means:
        # 1 = VIP (Alta Freq/Monetary, Baja Recency)
        # 2 = Dormidos (Alta Recency, Baja Freq/Monetary)
        # 3 = Regulares (Valores medios)
        # 0 = Esporádicos (Bajo valor)
        self.segment_labels = {
            0: "Esporádicos",
            1: "VIP / Top",
            2: "En Riesgo (Dormidos)",
            3: "Regulares"
        }
        
    def process_segmentation(self, request: SegmentationRequest) -> SegmentationResponse:
        start_time = time.time()
        
        try:
            if not self.model.is_ready:
                raise RuntimeError(
                    "El modelo K-Means no está entrenado. "
                    "Ejecuta el pipeline de entrenamiento de segmentación primero."
                )

            # 1. Extraer features RFM de los clientes
            client_data = [client.model_dump() for client in request.clients]
            logger.info("Agrupando %d clientes (Campaña %s)", len(client_data), request.campaign_id)
            
            # 2. Obtener predicciones (IDs de cluster 0 a k-1)
            predictions = self.model.predict(client_data)
            
            # 3. Agrupar clientes por segmento
            segments_dict: Dict[int, List[int]] = {}
            for i, segment_id in enumerate(predictions):
                client_id = request.clients[i].client_id
                if segment_id not in segments_dict:
                    segments_dict[segment_id] = []
                segments_dict[segment_id].append(client_id)
                
            # 4. Generación de contenido (si lo pidieron, delegar al módulo LLM)
            # if request.generate_content: ...
            
            # 5. Formatear la respuesta
            results = []
            for seg_id, client_ids in segments_dict.items():
                label = self.segment_labels.get(seg_id, f"Segmento {seg_id}")
                results.append(SegmentResult(
                    segment_id=seg_id,
                    segment_name=label,
                    client_ids=client_ids,
                    conversion_rate_prediction=None, # Puede llenarse con prediction_service
                    custom_text=None
                ))
            
            response = SegmentationResponse(
                campaign_id=request.campaign_id,
                segments=results
            )
            
            self._log_prediction(request, response, start_time, True)
            return response
            
        except Exception as e:
            logger.error("Error en process_segmentation: %s", e)
            self._log_prediction(request, None, start_time, False, str(e))
            raise e
            
    def _log_prediction(self, request: SegmentationRequest, response: SegmentationResponse | None, start_time: float, success: bool, error: str = None):
        """Loggea la petición a la BD de forma asíncrona o tolerante a fallos."""
        if not self.db:
            return
            
        execution_time_ms = int((time.time() - start_time) * 1000)
        from sqlalchemy import text
        
        # Placeholder para guardar logs (solo intenta si la tabla existe o si no falla el commit)
        sql = text("""
            INSERT IGNORE INTO ml_predictions_log 
            (campaign_id, endpoint, request_data, response_data, response_time_ms, model_version, success)
            VALUES (:campaign_id, :endpoint, :req_data, :res_data, :time_ms, :version, :success)
        """)
        
        req_json = request.model_dump_json()
        res_json = response.model_dump_json() if response else json.dumps({"error": error})
        
        try:
            self.db.execute(sql, {
                "campaign_id": request.campaign_id,
                "endpoint": "/segmentation/predict",
                "req_data": req_json,
                "res_data": res_json,
                "time_ms": execution_time_ms,
                "version": "v1.0",
                "success": success
            })
            self.db.commit()
        except Exception as log_error:
            self.db.rollback()
            logger.warning("No se pudo guardar el log en BD (probablemente falte la tabla): %s", log_error)
