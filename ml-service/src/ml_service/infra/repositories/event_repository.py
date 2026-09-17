from sqlalchemy.orm import Session
import pandas as pd

class EventRepository:
    """
    Repositorio para datos de series de tiempo/eventos de interacción de los clientes 
    (ej. clicks, aperturas, compras).
    """
    def __init__(self, db: Session):
        self.db = db
        
    def get_recent_events(self, days: int = 30) -> pd.DataFrame:
        """
        Obtiene los eventos recientes para armar nuevas features temporales.
        """
        # Este es un esqueleto asumiendo que tienes una tabla de 'events'
        query = f"SELECT * FROM events WHERE created_at >= DATE_SUB(NOW(), INTERVAL {days} DAY)"
        try:
            df = pd.read_sql(query, self.db.bind)
            return df
        except Exception:
            # Fallback en caso de que la tabla no exista todavía
            return pd.DataFrame()
