import re

class TextCleaner:
    """
    Utilidad para limpiar textos (emails, logs, descripciones) antes de pasarlos a NLP.
    """
    @staticmethod
    def clean(text: str) -> str:
        """
        Remueve HTML tags, espacios extra y caracteres especiales no deseados.
        """
        if not text:
            return ""
            
        # Remover HTML
        text = re.sub(r'<[^>]+>', ' ', text)
        # Quitar espacios múltiples
        text = re.sub(r'\s+', ' ', text).strip()
        
        return text
