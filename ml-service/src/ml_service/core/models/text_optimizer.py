"""
TextOptimizerModel — Cliente para LLM (GroqCloud)
Genera y optimiza copys de campañas de marketing utilizando Llama 3.
"""

from ml_service.config.settings import get_settings
import logging

logger = logging.getLogger(__name__)
settings = get_settings()

class TextOptimizerModel:
    """
    Cliente para comunicarse con Groq (Llama 3) para mejorar copys y generar ganchos.
    La importación es lazy para optimizar el arranque.
    """

    def __init__(self):
        self._client = None
        self.model_name = "qwen/qwen3.8-27b"

    def _get_client(self):
        """Inicializa el cliente Groq solo cuando se necesita."""
        if self._client is None and settings.GROQ_API_KEY:
            from groq import AsyncGroq
            self._client = AsyncGroq(api_key=settings.GROQ_API_KEY)
        return self._client

    async def optimize_text(self, segment_description: str, base_subject: str = None, base_html: str = None) -> dict:
        """
        Llama al LLM para generar un texto persuasivo orientado al segmento, respetando HTML y variables.
        """
        client = self._get_client()
        if not client:
            return {
                "optimized_subject": f"[Offline] {base_subject}",
                "optimized_html": base_html
            }

        system_prompt = (
            "Eres un experto en marketing digital, copywriting persuasivo y analizador de código HTML. "
            "Tu objetivo es re-escribir el texto de correos electrónicos para generar alta conversión adaptado al segmento proporcionado.\n"
            "REGLAS ESTRICTAS (Si no las cumples, el sistema colapsará):\n"
            "1. RECIBIRÁS código HTML. NO debes eliminar ni modificar NINGUNA etiqueta HTML (<style>, <body>, <p>, <a>, etc.), ni clases CSS, ni atributos.\n"
            "2. RECIBIRÁS variables en formato {{variable}}. NO debes eliminarlas, modificarlas ni traducirlas bajo ninguna circunstancia.\n"
            "3. SOLO debes re-escribir el TEXTO VISIBLE que está dentro de las etiquetas (ej. dentro de <p>, <h1>, <h2>) para que sea más persuasivo para el segmento.\n"
            "4. NO agregues texto conversacional (ej. 'Aquí tienes la propuesta', 'Espero que sirva').\n"
            "5. DEBES responder ÚNICAMENTE con un objeto JSON válido, sin comillas invertidas (```json). El JSON debe tener exactamente estas dos claves:\n"
            "{\n"
            "  \"optimized_subject\": \"Aquí pones el asunto mejorado\",\n"
            "  \"optimized_html\": \"Aquí pones el HTML completo con el texto interior optimizado\"\n"
            "}"
        )

        user_prompt = f"Segmento objetivo: '{segment_description}'.\n\n"
        if base_subject:
            user_prompt += f"Asunto original:\n{base_subject}\n\n"
        if base_html:
            user_prompt += f"HTML original:\n{base_html}"

        try:
            logger.info("Enviando petición a Groq (Modelo: %s) para segmento: %s", self.model_name, segment_description)
            response = await client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.7,
                max_tokens=800,
                response_format={"type": "json_object"}
            )
            content = response.choices[0].message.content
            
            import json
            try:
                # Intenta limpiar marcas de markdown si el modelo las incluye por error
                clean_content = content.strip()
                if clean_content.startswith("```json"):
                    clean_content = clean_content[7:]
                if clean_content.startswith("```"):
                    clean_content = clean_content[3:]
                if clean_content.endswith("```"):
                    clean_content = clean_content[:-3]
                    
                parsed_json = json.loads(clean_content.strip())
                
                # Fallback en caso de que el modelo devuelva 'optimized_text' (comportamiento antiguo)
                if "optimized_text" in parsed_json and "optimized_subject" not in parsed_json:
                    return {
                        "optimized_subject": base_subject,
                        "optimized_html": parsed_json["optimized_text"]
                    }
                    
                return parsed_json
            except json.JSONDecodeError:
                logger.error("Error parseando JSON de Groq: %s", content)
                return {"optimized_subject": base_subject, "optimized_html": base_html}
                
        except Exception as e:
            logger.error("Error generando texto con Groq: %s", e)
            return {"optimized_subject": f"Error: {str(e)}", "optimized_html": base_html}
