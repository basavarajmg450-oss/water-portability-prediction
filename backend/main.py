from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import pandas as pd
import io

from schemas import WaterQualityInput, PredictionOutput, BatchPredictionInput, BatchPredictionOutput
from predictor import get_predictor, Predictor

app = FastAPI(title="Water Potability Predictor")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check(predictor: Predictor = Depends(get_predictor)):
    if predictor.pipeline is not None:
        return {"status": "ok", "model_loaded": True}
    return {"status": "error", "model_loaded": False}

@app.post("/predict", response_model=PredictionOutput)
def predict_single(data: WaterQualityInput, predictor: Predictor = Depends(get_predictor)):
    try:
        features = data.dict()
        result = predictor.predict_single(features)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/batch", response_model=BatchPredictionOutput)
def predict_batch(data: BatchPredictionInput, predictor: Predictor = Depends(get_predictor)):
    try:
        items = [item.dict() for item in data.items]
        result = predictor.predict_batch(items)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/batch/csv", response_model=BatchPredictionOutput)
async def predict_batch_csv(file: UploadFile = File(...), predictor: Predictor = Depends(get_predictor)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")
    
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        
        # Basic validation for required columns
        required_columns = [
            'ph', 'Hardness', 'Solids', 'Chloramines', 'Sulfate', 
            'Conductivity', 'Organic_carbon', 'Trihalomethanes', 'Turbidity'
        ]
        
        # Check if all columns exist
        missing_columns = [col for col in required_columns if col not in df.columns]
        if missing_columns:
            raise HTTPException(status_code=400, detail=f"Missing columns: {', '.join(missing_columns)}")
            
        # Clean data (fill NaNs with mean as per training pipeline logic)
        # But we pass as dicts to predictor which handles it if it's the full pipeline
        # Actually the pipeline has an imputer, so we just pass the data
        
        items = df[required_columns].to_dict(orient='records')
        result = predictor.predict_batch(items)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
