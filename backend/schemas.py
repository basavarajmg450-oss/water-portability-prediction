from pydantic import BaseModel, Field
from typing import List, Optional

class WaterQualityInput(BaseModel):
    ph: float = Field(..., ge=0, le=14, description="pH of water")
    Hardness: float = Field(..., ge=0, le=500, description="Hardness in mg/L")
    Solids: float = Field(..., ge=0, le=60000, description="Total dissolved solids in ppm")
    Chloramines: float = Field(..., ge=0, le=15, description="Chloramines in ppm")
    Sulfate: float = Field(..., ge=0, le=500, description="Sulfate in mg/L")
    Conductivity: float = Field(..., ge=0, le=800, description="Conductivity in μS/cm")
    Organic_carbon: float = Field(..., ge=0, le=30, description="Organic carbon in ppm")
    Trihalomethanes: float = Field(..., ge=0, le=120, description="Trihalomethanes in μg/L")
    Turbidity: float = Field(..., ge=0, le=10, description="Turbidity in NTU")

class PredictionOutput(BaseModel):
    prediction: int
    is_safe: bool
    confidence: float
    risk_level: str
    top_features: List[dict]
    recommendation: str

class BatchPredictionInput(BaseModel):
    items: List[WaterQualityInput]

class BatchPredictionOutput(BaseModel):
    results: List[PredictionOutput]
    summary: dict
