from pydantic import BaseModel, Field
from typing import List, Optional

class ClientFeature(BaseModel):
    client_id: int
    total_purchases: float
    avg_ticket: float
    recency_days: int
    frequency: int
    monetary_value: float
    preferred_category: Optional[str] = None
    email_open_rate: float
    click_through_rate: float

class SegmentationRequest(BaseModel):
    campaign_id: int
    clients: List[ClientFeature]
    generate_content: bool = Field(default=False, description="Set to True to also generate custom text for segments")

class SegmentResult(BaseModel):
    segment_id: int
    segment_name: str
    client_ids: List[int]
    conversion_rate_prediction: Optional[float] = None
    custom_text: Optional[str] = None

class SegmentationResponse(BaseModel):
    campaign_id: int
    segments: List[SegmentResult]
