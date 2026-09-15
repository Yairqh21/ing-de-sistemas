from ml_service.core.models.text_optimizer import TextOptimizerModel
from ml_service.core.preprocessing.text_cleaner import TextCleaner
from pydantic import BaseModel

class ContentOptimizationRequest(BaseModel):
    segment_description: str
    base_subject: str = None
    base_html: str = None

class ContentService:
    """
    Orquestador para la generación y optimización de copys de campañas usando LLMs.
    """
    def __init__(self):
        self.model = TextOptimizerModel()
        
    async def generate_campaign_text(self, request: ContentOptimizationRequest) -> dict:
        """
        Llama al LLM para optimizar el HTML y el asunto según el segmento.
        (Omitimos TextCleaner porque destruiría el código HTML).
        """
        optimized = await self.model.optimize_text(
            segment_description=request.segment_description,
            base_subject=request.base_subject,
            base_html=request.base_html
        )
        return optimized
