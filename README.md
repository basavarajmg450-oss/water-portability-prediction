# AquaPure: Drinking Water Potability Predictor

A production-ready web application that predicts drinking water safety using Machine Learning.

## Features
- **Machine Learning Models**: Implements Random Forest, XGBoost, and Logistic Regression with SMOTE for handling class imbalance.
- **FastAPI Backend**: Robust API with `/predict` (single) and `/predict/batch` (JSON/CSV) endpoints.
- **React Frontend**: Modern UI with Tailwind CSS, prediction form, result visualization, and batch upload support.
- **Risk Assessment**: Categorizes safety with High, Medium, and Low risk levels based on model confidence.

## Project Structure
```
/code/
├── model/           # ML training module
│   ├── train.py     # Training pipeline
│   ├── data/        # (Gitignored) Dataset storage
│   └── artifacts/   # (Gitignored) Output model artifacts
├── backend/         # FastAPI service
│   ├── main.py      # App entry point
│   ├── predictor.py # Inference logic
│   └── artifacts/   # Loaded from model/ training
├── frontend/        # React + Vite application
│   ├── src/         # UI components and API client
│   └── tailwind...  # UI configuration
└── README.md
```

## Setup & Running

### 1. Backend (Python 3.10+)
Train the model and start the FastAPI server:
```bash
# Set up virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r model/requirements.txt
pip install -r backend/requirements.txt

# Generate sample data and train (if needed)
python3 model/generate_data.py
cd model && python3 train.py
cd ..

# Copy artifacts to backend
mkdir -p backend/artifacts
cp model/artifacts/* backend/artifacts/

# Run backend
cd backend
uvicorn main:app --reload --port 8000
```

### 2. Frontend (Node 18+)
```bash
cd frontend
npm install
# Set API URL if not default
# export VITE_API_URL=http://localhost:8000
npm run dev
```

## Dataset Features
- **ph**: 0 to 14
- **Hardness**: 0 to 500 mg/L
- **Solids**: 0 to 60,000 ppm
- **Chloramines**: 0 to 15 ppm
- **Sulfate**: 0 to 500 mg/L
- **Conductivity**: 0 to 800 μS/cm
- **Organic Carbon**: 0 to 30 ppm
- **Trihalomethanes**: 0 to 120 μg/L
- **Turbidity**: 0 to 10 NTU

## License
MIT
