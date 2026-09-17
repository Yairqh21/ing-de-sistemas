from sqlalchemy.orm import Session
import pandas as pd
from sqlalchemy import text

class CustomerRepository:
    """
    Repositorio para leer y escribir features (características) de clientes.
    """
    def __init__(self, db: Session):
        self.db = db
        
    def get_client_features(self) -> pd.DataFrame:
        """
        Extrae las características de los clientes usando pandas para entrenamiento/predicción batch.
        """
        # Usamos la conexión base del engine de SQLAlchemy
        query = "SELECT * FROM client_features"
        df = pd.read_sql(query, self.db.bind)
        return df
        
    def get_client_features_by_ids(self, client_ids: list[int]) -> pd.DataFrame:
        """
        Obtiene características de clientes específicos.
        """
        if not client_ids:
            return pd.DataFrame()
            
        ids_str = ",".join(map(str, client_ids))
        query = f"SELECT * FROM client_features WHERE client_id IN ({ids_str})"
        df = pd.read_sql(query, self.db.bind)
        return df
