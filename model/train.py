import pandas as pd
import numpy as np
import joblib
import json
import os
from sklearn.model_selection import train_test_split, GridSearchCV, StratifiedKFold
from sklearn.preprocessing import StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline as ImbPipeline
from sklearn.metrics import classification_report, confusion_matrix, f1_score, recall_score

def train():
    # 1. Load Data
    data_path = 'water_potability.csv'
    if not os.path.exists(data_path):
        # Try parent directory if not found (for different execution contexts)
        data_path = os.path.join(os.path.dirname(__file__), 'water_potability.csv')
    
    df = pd.read_csv(data_path)
    X = df.drop('Potability', axis=1)
    y = df['Potability']

    # 2. Split Data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    # 3. Preprocessing
    imputer = SimpleImputer(strategy='mean')
    scaler = StandardScaler()

    # Define models to test
    models = {
        'LogisticRegression': {
            'model': LogisticRegression(max_iter=1000, random_state=42),
            'params': {
                'classifier__C': [0.1, 1, 10],
                'classifier__penalty': ['l2']
            }
        },
        'RandomForest': {
            'model': RandomForestClassifier(random_state=42),
            'params': {
                'classifier__n_estimators': [100, 200],
                'classifier__max_depth': [None, 10, 20]
            }
        },
        'XGBoost': {
            'model': XGBClassifier(random_state=42, use_label_encoder=False, eval_metric='logloss'),
            'params': {
                'classifier__n_estimators': [100, 200],
                'classifier__max_depth': [3, 6],
                'classifier__learning_rate': [0.01, 0.1]
            }
        }
    }

    best_score = -1
    best_model_pipeline = None
    best_model_name = ""

    results = {}

    for name, config in models.items():
        print(f"Training {name}...")
        pipeline = ImbPipeline([
            ('imputer', imputer),
            ('smote', SMOTE(random_state=42)),
            ('scaler', scaler),
            ('classifier', config['model'])
        ])

        grid = GridSearchCV(
            pipeline,
            config['params'],
            cv=StratifiedKFold(n_splits=5),
            scoring='f1_weighted',
            n_jobs=-1
        )

        grid.fit(X_train, y_train)
        
        y_pred = grid.predict(X_test)
        
        # Scoring: F1(Unsafe/0) * 0.6 + Recall(Unsafe/0) * 0.4
        # Note: In the dataset, 0 is often Unsafe and 1 is Potable.
        # But let's check class report.
        report = classification_report(y_test, y_pred, output_dict=True)
        
        # Safely get metrics for class '0' (Unsafe)
        f1_unsafe = report.get('0', report.get(0, {})).get('f1-score', 0)
        recall_unsafe = report.get('0', report.get(0, {})).get('recall', 0)
        
        weighted_score = f1_unsafe * 0.6 + recall_unsafe * 0.4
        
        print(f"{name} Weighted Score: {weighted_score:.4f}")
        
        results[name] = {
            'weighted_score': weighted_score,
            'best_params': grid.best_params_,
            'classification_report': report
        }

        if weighted_score > best_score:
            best_score = weighted_score
            best_model_pipeline = grid.best_estimator_
            best_model_name = name

    print(f"Best Model: {best_model_name} with score {best_score:.4f}")

    # 4. Save Artifacts
    os.makedirs('artifacts', exist_ok=True)
    
    # Save the full pipeline
    joblib.dump(best_model_pipeline, 'artifacts/model_pipeline.pkl')
    
    # Extract feature importance if available
    classifier = best_model_pipeline.named_steps['classifier']
    feature_names = X.columns.tolist()
    importance = {}

    if hasattr(classifier, 'feature_importances_'):
        importance = dict(zip(feature_names, classifier.feature_importances_.tolist()))
    elif hasattr(classifier, 'coef_'):
        importance = dict(zip(feature_names, np.abs(classifier.coef_[0]).tolist()))

    with open('artifacts/feature_importance.json', 'w') as f:
        json.dump(importance, f)

    # Save metadata
    metadata = {
        'best_model': best_model_name,
        'best_score': best_score,
        'features': feature_names
    }
    with open('artifacts/metadata.json', 'w') as f:
        json.dump(metadata, f)

    print("Artifacts saved in model/artifacts/")

if __name__ == "__main__":
    train()
