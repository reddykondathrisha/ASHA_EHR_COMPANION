"""
Machine Learning Risk Prediction Module
----------------------------------------
Loads serialized Scikit-Learn model artifacts and executes local risk assessment predictions.
Computes probability-based risk scores and deterministic feature importance attributions.
"""

import os
import sys
import joblib
import numpy as np
from datetime import datetime
from sklearn.ensemble import RandomForestClassifier

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from preprocessing import extract_features, FEATURE_NAMES

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
MODEL_PATH = os.path.join(MODEL_DIR, "risk_model.joblib")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.joblib")
ENCODER_PATH = os.path.join(MODEL_DIR, "label_encoder.joblib")

_model = None
_scaler = None
_encoder = None


def load_ml_artifacts():
    global _model, _scaler, _encoder
    if _model is not None and _scaler is not None and _encoder is not None:
        return _model, _scaler, _encoder

    if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH) and os.path.exists(ENCODER_PATH):
        try:
            _model = joblib.load(MODEL_PATH)
            _scaler = joblib.load(SCALER_PATH)
            _encoder = joblib.load(ENCODER_PATH)

            if not isinstance(_model, RandomForestClassifier):
                raise TypeError(f"Loaded model is not RandomForestClassifier: {type(_model)}")

            print("[ML Engine] Random Forest model loaded successfully.")
            return _model, _scaler, _encoder
        except Exception as e:
            print(f"[ML Engine ERROR] Failed to load trained artifacts: {str(e)}")

    # Auto-train if artifacts are missing or invalid
    print("[ML Engine] Saved artifacts missing or invalid. Running training pipeline...")
    from train_model import train_and_evaluate
    _model, _scaler, _encoder = train_and_evaluate()
    return _model, _scaler, _encoder


def predict_patient_risk(data: dict) -> dict:
    """
    Executes local ML prediction on input patient dictionary data.
    Returns structured assessment results, score, disease risks, and risk factor explanations.
    """
    model, scaler, encoder = load_ml_artifacts()

    patient_id = data.get("patientId") or data.get("childId") or data.get("id") or "PAT-1001"
    patient_name = data.get("patientName") or data.get("fullName") or data.get("childName") or data.get("name") or "Patient Record"

    # 1. Feature Extraction & Validation
    features = extract_features(data)
    
    # PART 26: Debug Logging of Normalized Features
    print(f"[ML INPUT] patient_id={patient_id} features={list(features)}")

    features_2d = features.reshape(1, -1)
    scaled_features = scaler.transform(features_2d)

    # 2. ML Model Inference & Class Probabilities
    pred_class_idx = model.predict(scaled_features)[0]
    probabilities = model.predict_proba(scaled_features)[0]
    classes = [str(c).upper() for c in encoder.classes_]

    # Map predicted integer index through label encoder classes
    raw_pred = classes[pred_class_idx] # "HIGH", "MODERATE", "LOW"

    # Class probabilities dictionary
    prob_dict = {classes[i]: float(probabilities[i]) for i in range(len(classes))}
    p_high = prob_dict.get("HIGH", 0.0)
    p_mod = prob_dict.get("MODERATE", 0.0)
    p_low = prob_dict.get("LOW", 0.0)

    # Risk Score calculation from class probabilities
    if raw_pred == "HIGH":
        risk_score = int(round(70 + p_high * 28))
    elif raw_pred == "MODERATE":
        risk_score = int(round(40 + p_mod * 28))
    else:
        risk_score = int(round(10 + (1.0 - p_low) * 28))
    risk_score = max(5, min(99, risk_score))

    # 3. Clinical Factor & Disease Risk Breakdown
    age = features[0]
    gender_encoded = features[1]
    systolic = features[2]
    diastolic = features[3]
    sugar = features[4]
    hb = features[5]
    bmi = features[6]
    is_pregnant = features[7] == 1.0
    child_malnutrition = features[8]

    risk_factors = []
    recommendations = []

    # Hypertension Check
    if systolic >= 140 or diastolic >= 90:
        risk_factors.append(f"Elevated Blood Pressure ({int(systolic)}/{int(diastolic)} mmHg)")
        recommendations.append("Anti-hypertensive evaluation at PHC & low-sodium dietary plan")
        htn_level = "High"
    elif systolic >= 130 or diastolic >= 85:
        risk_factors.append(f"Pre-hypertension BP ({int(systolic)}/{int(diastolic)} mmHg)")
        recommendations.append("Weekly blood pressure tracking & regular exercise")
        htn_level = "Moderate"
    else:
        htn_level = "Low"

    # Diabetes Check
    if sugar >= 140.0:
        risk_factors.append(f"Elevated Fasting Glucose ({int(sugar)} mg/dL)")
        recommendations.append("Glycemic control evaluation & HbA1c laboratory confirmation")
        diabetes_level = "High"
    elif sugar >= 110.0:
        risk_factors.append(f"Impaired Fasting Glucose ({int(sugar)} mg/dL)")
        recommendations.append("Dietary sugar restriction & physical activity counselling")
        diabetes_level = "Moderate"
    else:
        diabetes_level = "Low"

    # Anemia Check
    if hb < 9.0:
        risk_factors.append(f"Severe Anemia (Hb {hb:.1f} g/dL)")
        recommendations.append("Urgent PHC/CHC referral for parenteral iron/transfusion evaluation")
        anemia_level = "High"
    elif hb < 11.0:
        risk_factors.append(f"Moderate Anemia (Hb {hb:.1f} g/dL)")
        recommendations.append("Prophylactic/Therapeutic Iron Folic Acid (IFA) supplementation")
        anemia_level = "High" if is_pregnant else "Moderate"
    else:
        anemia_level = "Low"

    # Maternal Health Check
    if is_pregnant:
        if systolic >= 135 or diastolic >= 85 or hb < 10.5:
            risk_factors.append("High-Risk Pregnancy (Preeclampsia / Severe Anemia Markers)")
            recommendations.append("Immediate ANC specialist review & doorstep tracking")
            maternal_level = "High"
        else:
            risk_factors.append("Active Maternal ANC Tracking Required")
            recommendations.append("Monthly ANC checkups, tetanus toxoid & IFA compliance")
            maternal_level = "Moderate"
    else:
        maternal_level = "Low"

    # Child Malnutrition Check
    if age <= 12 and child_malnutrition == 2.0:
        risk_factors.append("Severe Acute Malnutrition (SAM)")
        recommendations.append("Urgent admission to Nutritional Rehabilitation Center (NRC)")
        child_level = "High"
    elif age <= 12 and child_malnutrition == 1.0:
        risk_factors.append("Moderate Acute Malnutrition (MAM)")
        recommendations.append("Supplementary nutrition rations & fortnightly growth tracking")
        child_level = "Moderate"
    else:
        child_level = "Low"

    # Obesity Check
    if bmi >= 35.0:
        risk_factors.append(f"Severe Obesity (BMI {bmi:.1f} kg/m²)")
        recommendations.append("Weight management & cardiovascular risk screening")
    elif bmi >= 30.0:
        risk_factors.append(f"High Body Mass Index (BMI {bmi:.1f} kg/m²)")
        recommendations.append("Dietary modification & physical activity monitoring")

    # 4. Clinical Safety Recall Guardrail Evaluation (Part 21 & 22)
    has_critical = (
        (systolic >= 140 or diastolic >= 90) or
        (sugar >= 140.0) or
        (hb < 9.0) or
        (is_pregnant and (systolic >= 135 or hb < 10.5)) or
        (age <= 12 and child_malnutrition == 2.0) or
        (bmi >= 35.0)
    )
    has_moderate = (
        (130 <= systolic < 140 or 85 <= diastolic < 90) or
        (110.0 <= sugar < 140.0) or
        (9.0 <= hb < 11.0) or
        is_pregnant or
        (age <= 12 and child_malnutrition == 1.0) or
        (30.0 <= bmi < 35.0)
    )

    safety_override_triggered = False
    final_risk_level = raw_pred

    if has_critical and final_risk_level != "HIGH":
        final_risk_level = "HIGH"
        risk_score = max(risk_score, int(round(75 + p_high * 24)))
        safety_override_triggered = True
    elif has_moderate and final_risk_level == "LOW":
        final_risk_level = "MODERATE"
        risk_score = max(risk_score, int(round(45 + p_mod * 24)))
        safety_override_triggered = True

    # Display level string
    if final_risk_level == "HIGH":
        risk_level_display = "HIGH RISK"
        risk_level_short = "HIGH"
    elif final_risk_level == "MODERATE":
        risk_level_display = "MEDIUM RISK"
        risk_level_short = "MEDIUM"
    else:
        risk_level_display = "LOW RISK"
        risk_level_short = "LOW"

    # Ensure observations accurately reflect measurements (Part 23)
    if not risk_factors:
        risk_factors.append("Normal physiological vitals & clinical parameters within baseline")
        recommendations.append("Continue routine preventive healthcare checkups & balanced diet")

    # Priority & Referral text
    if final_risk_level == "HIGH":
        priority = "Urgent PHC / Medical Officer Referral Required"
        referral_action = "Refer to Primary Health Center (PHC) for urgent clinical management"
        next_followup = "Within 48 Hours"
    elif final_risk_level == "MODERATE":
        priority = "Routine PHC Monitoring & Follow-Up"
        referral_action = "Schedule routine PHC visit & ASHA doorstep monitoring"
        next_followup = "Within 7 Days"
    else:
        priority = "Baseline Preventive Healthcare"
        referral_action = "Continue regular community health checkups"
        next_followup = "30 Days"

    now_iso = datetime.utcnow().isoformat()

    return {
        "patient_id": patient_id,
        "patient_name": patient_name,
        "model_prediction": raw_pred,                                # "HIGH", "MODERATE", "LOW"
        "model_probabilities": {"HIGH": p_high, "MODERATE": p_mod, "LOW": p_low},
        "safety_override_triggered": safety_override_triggered,
        "risk_level": risk_level_short,                             # "LOW", "MEDIUM", "HIGH"
        "risk_level_display": risk_level_display,                   # "LOW RISK", "MEDIUM RISK", "HIGH RISK"
        "risk_score": risk_score,                                   # 0 - 100 percentage
        "risk_factors": risk_factors,
        "recommendations": recommendations,
        "priority": priority,
        "referral_action": referral_action,
        "next_followup": next_followup,
        "model_version": "1.0.0-RandomForest",
        "assessment_date": now_iso,
        "disease_risks": {
            "hypertension": {"level": htn_level},
            "diabetes": {"level": diabetes_level},
            "anemia": {"level": anemia_level},
            "maternal": {"level": maternal_level},
            "child": {"level": child_level},
        },
        "disclaimer": "AI-assisted risk assessment for decision support only. This result is not a medical diagnosis. Clinical evaluation by a qualified healthcare professional is required."
    }
