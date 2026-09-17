from sqlalchemy.orm import Session
from typing import List, Dict, Any
from sqlalchemy import text

class CampaignRepository:
    """
    Repositorio para gestionar datos relacionados con las campañas.
    """
    def __init__(self, db: Session):
        self.db = db
        
    def save_segment(self, campaign_id: int, segment_id: int, segment_name: str, client_count: int, custom_text: str = None, conversion_rate: float = None):
        """
        Guarda el resultado de una segmentación para una campaña.
        """
        sql = text("""
            INSERT INTO campaign_segments 
            (campaign_id, segment_id, segment_name, client_count, custom_text, conversion_rate_prediction)
            VALUES (:campaign_id, :segment_id, :segment_name, :client_count, :custom_text, :conversion_rate)
        """)
        self.db.execute(sql, {
            "campaign_id": campaign_id,
            "segment_id": segment_id,
            "segment_name": segment_name,
            "client_count": client_count,
            "custom_text": custom_text,
            "conversion_rate": conversion_rate
        })
        self.db.commit()
