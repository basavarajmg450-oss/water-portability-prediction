import joblib
import json
import os
import pandas as pd
import numpy as np
from functools import lru_cache
from typing import List, Dict

class Predictor:
    def __init__(self, artifacts_dir: str):
        self.artifacts_dir = artifacts_dir
        self.pipeline = None
        self.feature_importance = None
        self.metadata = None
        self.load_artifacts()

    def load_artifacts(self):
        model_path = os.path.join(self.artifacts_dir, 'model_pipeline.pkl')
        importance_path = os.path.join(self.artifacts_dir, 'feature_importance.json')
        metadata_path = os.path.join(self.artifacts_dir, 'metadata.json')

        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found at {model_path}")
        
        self.pipeline = joblib.load(model_path)
        
        if os.path.exists(importance_path):
            with open(importance_path, 'r') as f:
                self.feature_importance = json.load(f)
        
        if os.path.exists(metadata_path):
            with open(metadata_path, 'r') as f:
                self.metadata = json.load(f)

    def derive_risk_level(self, confidence: float, prediction: int) -> str:
        # High (>75% unsafe), Medium (50-75%), Low (<50%)
        # Assuming prediction=0 means Unsafe
        if prediction == 0:
            if confidence > 0.75:
                return "High"
            elif confidence > 0.50:
                return "Medium"
            else:
                return "Low"
        else: # Safe
            if confidence > 0.75:
                return "Low" # Low risk if safe with high confidence
            else:
                return "Medium"

    def get_top_features(self, n: int = 3) -> List[Dict]:
        if not self.feature_importance:
            return []
        
        sorted_importance = sorted(self.feature_importance.items(), key=lambda x: x[1], reverse=True)
        return [{"feature": k, "importance": v} for k, v in sorted_importance[:n]]

    def generate_recommendation(self, prediction: int, risk_level: str) -> str:
        if prediction == 1: # Safe
            if risk_level == "Low":
                return "Water is safe to drink based on the current parameters."
            else:
                return "Water appears safe, but caution is advised. Regular testing is recommended."
        else: # Unsafe
            if risk_level == "High":
                return "CRITICAL: Water is highly likely unsafe. Do not consume without professional treatment."
            elif risk_level == "Medium":
                return "Water quality is suboptimal. Recommend filtration or boiling before use."
            else:
                return "Water may be unsafe. Consider further analysis before drinking."

    def predict_single(self, features: dict) -> dict:
        df = pd.DataFrame([features])
        
        # Ensure correct column order if metadata is available
        if self.metadata and 'features' in self.metadata:
            df = df[self.metadata['features']]
            
        prediction = int(self.pipeline.predict(df)[0])
        probabilities = self.pipeline.predict_proba(df)[0]
        confidence = float(np.max(probabilities))
        
        # If prediction is 1 (Safe), confidence is probabilities[1]
        # If prediction is 0 (Unsafe), confidence is probabilities[0]
        
        risk_level = self.derive_risk_level(confidence, prediction)
        top_features = self.get_top_features()
        recommendation = self.generate_recommendation(prediction, risk_level)
        
        return {
            "prediction": prediction,
            "is_safe": True if prediction == 1 else False,
            "confidence": confidence,
            "risk_level": risk_level,
            "top_features": top_features,
            "recommendation": recommendation
        }

    def predict_batch(self, items: List[dict]) -> dict:
        results = [self.predict_single(item) for item in items]
        
        safe_count = sum(1 for r in results if r['is_safe'])
        unsafe_count = len(results) - safe_count
        avg_confidence = np.mean([r['confidence'] for r in results])
        
        return {
            "results": results,
            "summary": {
                "total": len(results),
                "safe": safe_count,
                "unsafe": unsafe_count,
                "safe_percentage": (safe_count / len(results)) * 100 if results else 0,
                "average_confidence": float(avg_confidence)
            }
        }

@lru_cache()
def get_predictor():
    artifacts_dir = os.path.join(os.path.dirname(__file__), 'artifacts')
    return Predictor(artifacts_dir)
