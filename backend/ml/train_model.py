"""
Machine Learning Model Training Pipeline
----------------------------------------
Trains an interpretable Random Forest Classifier (and Logistic Regression baseline)
for multi-parameter clinical risk classification (LOW, MODERATE, HIGH).

Outputs:
- backend/ml/model/risk_model.joblib
- backend/ml/model/scaler.joblib
- backend/ml/model/label_encoder.joblib
"""

import os
import sys
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, recall_score, f1_score, accuracy_score

# Ensure ml directory is on python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from preprocessing import extract_features, FEATURE_NAMES

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
DATASET_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dataset.csv")

os.makedirs(MODEL_DIR, exist_ok=True)


def generate_clinical_benchmark_dataset(num_samples=3000):
    """
    Generates a deterministic clinical benchmark training dataset grounded strictly in 
    established medical criteria (WHO/ICMR Guidelines for Hypertension, Diabetes, Anemia, Maternal & Child Risk).
    
    Ensures internal clinical consistency:
    - Systolic > Diastolic for all records.
    - Realistic height, weight, and BMI.
    - Pregnancy restricted to females aged 15-49.
    - Malnutrition restricted to children aged <= 12.
    """
    np.random.seed(42)
    
    ages = np.random.randint(1, 80, size=num_samples)
    genders = np.random.choice([0.0, 1.0], size=num_samples, p=[0.6, 0.4]) # 0.0=Female, 1.0=Male
    
    systolics = np.random.uniform(95, 185, size=num_samples)
    diastolics = []
    for sys in systolics:
        # Guarantee Systolic > Diastolic
        max_dia = min(sys - 10.0, 115.0)
        min_dia = max(55.0, sys - 70.0)
        diastolics.append(np.random.uniform(min_dia, max_dia))
    diastolics = np.array(diastolics)

    sugars = np.random.uniform(70, 250, size=num_samples)
    hbs = np.random.uniform(6.5, 16.0, size=num_samples)

    # Height and Weight generation based on age
    bmis = []
    for age in ages:
        if age <= 12:
            h_cm = np.random.uniform(70, 140)
            w_kg = np.random.uniform(10, 40)
        else:
            h_cm = np.random.uniform(145, 185)
            w_kg = np.random.uniform(40, 105)
        h_m = h_cm / 100.0
        bmi_val = round(w_kg / (h_m * h_m), 1)
        bmis.append(bmi_val)
    bmis = np.array(bmis)

    # Females aged 15-49 can be pregnant
    is_pregnant = []
    for i in range(num_samples):
        if genders[i] == 0.0 and 15 <= ages[i] <= 49:
            is_pregnant.append(float(np.random.choice([0, 1], p=[0.6, 0.4])))
        else:
            is_pregnant.append(0.0)
    is_pregnant = np.array(is_pregnant)

    # Children aged <= 12 can have malnutrition status
    child_malnutrition = []
    for i in range(num_samples):
        if ages[i] <= 12:
            child_malnutrition.append(float(np.random.choice([0.0, 1.0, 2.0], p=[0.5, 0.3, 0.2])))
        else:
            child_malnutrition.append(0.0)
    child_malnutrition = np.array(child_malnutrition)

    labels = []
    for i in range(num_samples):
        sys_val = systolics[i]
        dia_val = diastolics[i]
        sugar_val = sugars[i]
        hb_val = hbs[i]
        preg = is_pregnant[i]
        mal = child_malnutrition[i]
        bmi_val = bmis[i]

        # Clinical High Risk Criteria (High urgency / referral needed)
        high_criteria = (
            (sys_val >= 140 or dia_val >= 90) or
            (sugar_val >= 140.0) or
            (hb_val < 9.0) or
            (preg == 1.0 and (sys_val >= 135 or hb_val < 10.5)) or
            (mal == 2.0) or # Severe Acute Malnutrition
            (bmi_val >= 35.0)
        )

        # Clinical Moderate Risk Criteria (Needs PHC monitoring)
        moderate_criteria = (
            (130 <= sys_val < 140 or 85 <= dia_val < 90) or
            (110 <= sugar_val < 140) or
            (9.0 <= hb_val < 11.0) or
            (preg == 1.0) or
            (mal == 1.0) or # Moderate Acute Malnutrition
            (30.0 <= bmi_val < 35.0)
        )

        if high_criteria:
            labels.append("HIGH")
        elif moderate_criteria:
            labels.append("MODERATE")
        else:
            labels.append("LOW")

    X = np.column_stack([
        ages, genders, systolics, diastolics, sugars, hbs, bmis, is_pregnant, child_malnutrition
    ])
    y = np.array(labels)

    return X, y


def load_dataset():
    if os.path.exists(DATASET_PATH):
        print(f"[ML Training] Loading dataset from custom file: {DATASET_PATH}")
        df = pd.read_csv(DATASET_PATH)
        X_list = []
        y_list = []
        for idx, row in df.iterrows():
            feat = extract_features(row.to_dict())
            raw_lbl = str(row.get("risk_level") or row.get("label") or row.get("target") or "LOW").upper()
            if "HIGH" in raw_lbl:
                lbl = "HIGH"
            elif "MOD" in raw_lbl or "MEDIUM" in raw_lbl:
                lbl = "MODERATE"
            else:
                lbl = "LOW"
            X_list.append(feat)
            y_list.append(lbl)
        return np.array(X_list), np.array(y_list)
    else:
        print("[ML Training] No custom dataset.csv found. Generating clinical benchmark dataset based on WHO/ICMR criteria...")
        return generate_clinical_benchmark_dataset(num_samples=3000)


def train_and_evaluate():
    print("=========================================")
    print("      ASHA EHR ML MODEL TRAINING         ")
    print("=========================================")
    
    X, y = load_dataset()
    print(f"Dataset Size: {X.shape[0]} samples")
    print(f"Number of Features: {X.shape[1]}")
    print(f"Feature Names: {FEATURE_NAMES}")

    # Class distribution inspection
    unique_classes, counts = np.unique(y, return_counts=True)
    class_dist = dict(zip(unique_classes, counts))
    print(f"Class Distribution: {class_dist}")

    required_classes = {"LOW", "MODERATE", "HIGH"}
    missing_classes = required_classes - set(unique_classes)
    if missing_classes:
        print(f"[ML Training ERROR] Missing target class(es): {missing_classes}. Stopping training.")
        sys.exit(1)

    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)
    classes = list(label_encoder.classes_)
    print(f"Target Risk Classes (Encoded): {classes}")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # 1. Baseline Model: Logistic Regression
    print("\n--- Model 1: Logistic Regression Baseline ---")
    log_reg = LogisticRegression(max_iter=1000, random_state=42, class_weight="balanced")
    log_reg.fit(X_train_scaled, y_train)
    y_pred_lr = log_reg.predict(X_test_scaled)
    print("Baseline Accuracy:", accuracy_score(y_test, y_pred_lr))

    # 2. Primary Model: Random Forest Classifier
    print("\n--- Model 2: Random Forest Classifier (Primary ML Model) ---")
    rf_clf = RandomForestClassifier(
        n_estimators=150, max_depth=8, random_state=42, class_weight="balanced"
    )
    rf_clf.fit(X_train_scaled, y_train)
    y_pred_rf = rf_clf.predict(X_test_scaled)

    acc = accuracy_score(y_test, y_pred_rf)
    high_idx = classes.index("HIGH") if "HIGH" in classes else 0
    rec_high = recall_score(y_test, y_pred_rf, average=None)[high_idx]
    f1_macro = f1_score(y_test, y_pred_rf, average="macro")

    print(f"ML Benchmark Accuracy: {acc * 100:.2f}%")
    print(f"High-Risk Recall: {rec_high * 100:.2f}% (Crucial for clinical safety)")
    print(f"Macro F1-Score: {f1_macro:.4f}")
    print("\nConfusion Matrix:\n", confusion_matrix(y_test, y_pred_rf))
    print("\nClassification Report:\n", classification_report(y_test, y_pred_rf, target_names=classes))

    print("\n[DATASET LIMITATION NOTE]")
    print("Random Forest trained on a clinically rule-derived benchmark dataset for decision-support prototyping.")

    # Save model artifacts
    model_path = os.path.join(MODEL_DIR, "risk_model.joblib")
    scaler_path = os.path.join(MODEL_DIR, "scaler.joblib")
    encoder_path = os.path.join(MODEL_DIR, "label_encoder.joblib")

    joblib.dump(rf_clf, model_path)
    joblib.dump(scaler, scaler_path)
    joblib.dump(label_encoder, encoder_path)

    print(f"\nSuccessfully trained and saved model artifacts to:\n  - {model_path}\n  - {scaler_path}\n  - {encoder_path}")

    # Fresh Process Load & Type Verification
    loaded_model = joblib.load(model_path)
    if isinstance(loaded_model, RandomForestClassifier):
        print("[ML Engine] Random Forest model loaded successfully.")
    else:
        raise ValueError(f"Loaded artifact is not a RandomForestClassifier: {type(loaded_model)}")

    return rf_clf, scaler, label_encoder


if __name__ == "__main__":
    train_and_evaluate()
