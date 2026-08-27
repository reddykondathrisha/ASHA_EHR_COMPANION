"""
Preprocessing Pipeline for Patient Risk Assessment
--------------------------------------------------
Extracts numeric feature vectors from patient health records
for machine-learning model training and inference.
"""

import numpy as np

FEATURE_NAMES = [
    "age",
    "gender_encoded",
    "systolic",
    "diastolic",
    "sugar",
    "hb",
    "bmi",
    "is_pregnant",
    "child_malnutrition_encoded",
]


def extract_features(data: dict) -> np.ndarray:
    """
    Extracts a 1D numpy array of 9 numerical clinical features from a patient record dictionary.
    Raises ValueError if required numerical parameters are missing or invalid.
    """
    # 1. Age
    raw_age = data.get("age")
    if raw_age is None or str(raw_age).strip() == "":
        raise ValueError("Age is required.")
    try:
        age = float(raw_age)
        if age <= 0 or age > 120 or np.isnan(age):
            raise ValueError(f"Invalid age '{raw_age}'. Age must be between 1 and 120 years.")
    except (TypeError, ValueError) as e:
        if "Invalid age" in str(e):
            raise
        raise ValueError(f"Age must be a valid number, got '{raw_age}'.")

    # 2. Gender (Female=0.0, Male=1.0, Other=0.5)
    raw_gender = data.get("gender")
    if not raw_gender:
        raise ValueError("Gender is required.")
    gender_str = str(raw_gender).strip().lower()
    if gender_str.startswith("m") or gender_str == "1" or gender_str == "1.0":
        gender_encoded = 1.0
    elif gender_str.startswith("f") or gender_str == "0" or gender_str == "0.0":
        gender_encoded = 0.0
    else:
        gender_encoded = 0.5

    # 3. Systolic BP & 4. Diastolic BP
    raw_sys = data.get("systolic")
    raw_dia = data.get("diastolic")

    if (raw_sys is None or str(raw_sys).strip() == "") and "/" in str(data.get("bp", "")):
        parts = str(data.get("bp")).split("/")
        raw_sys, raw_dia = parts[0], parts[1]

    if raw_sys is None or str(raw_sys).strip() == "":
        raise ValueError("Systolic blood pressure is required.")
    if raw_dia is None or str(raw_dia).strip() == "":
        raise ValueError("Diastolic blood pressure is required.")

    try:
        systolic = float(raw_sys)
        if systolic <= 0 or np.isnan(systolic):
            raise ValueError("Systolic blood pressure must be a positive number.")
    except (TypeError, ValueError) as e:
        if "must be" in str(e):
            raise
        raise ValueError(f"Systolic blood pressure must be a valid number, got '{raw_sys}'.")

    try:
        diastolic = float(raw_dia)
        if diastolic <= 0 or np.isnan(diastolic):
            raise ValueError("Diastolic blood pressure must be a positive number.")
    except (TypeError, ValueError) as e:
        if "must be" in str(e):
            raise
        raise ValueError(f"Diastolic blood pressure must be a valid number, got '{raw_dia}'.")

    if systolic <= diastolic:
        raise ValueError(f"Invalid blood pressure: systolic BP ({int(systolic)}) must be greater than diastolic BP ({int(diastolic)}).")

    # 5. Fasting Blood Sugar (mg/dL)
    raw_sugar = data.get("sugar") if data.get("sugar") is not None else (data.get("fastingSugar") if data.get("fastingSugar") is not None else data.get("bloodSugar"))
    if raw_sugar is None or str(raw_sugar).strip() == "":
        raise ValueError("Blood sugar is required.")
    try:
        sugar = float(raw_sugar)
        if sugar <= 0 or np.isnan(sugar):
            raise ValueError("Blood sugar must be a positive number.")
    except (TypeError, ValueError) as e:
        if "must be" in str(e):
            raise
        raise ValueError(f"Blood sugar must be a valid number, got '{raw_sugar}'.")

    # 6. Hemoglobin (g/dL)
    raw_hb = data.get("hb") if data.get("hb") is not None else data.get("hemoglobin")
    if raw_hb is None or str(raw_hb).strip() == "":
        raise ValueError("Hemoglobin is required.")
    try:
        hb = float(raw_hb)
        if hb <= 0 or np.isnan(hb):
            raise ValueError("Hemoglobin must be a positive number.")
    except (TypeError, ValueError) as e:
        if "must be" in str(e):
            raise
        raise ValueError(f"Hemoglobin must be a valid number, got '{raw_hb}'.")

    # 7. BMI (Body Mass Index kg/m^2)
    if "bmi" in data and data["bmi"] is not None and str(data["bmi"]).strip() != "":
        bmi = float(data["bmi"])
    else:
        raw_weight = data.get("weight")
        raw_height = data.get("height")
        if raw_weight is None or str(raw_weight).strip() == "":
            raise ValueError("Weight is required.")
        if raw_height is None or str(raw_height).strip() == "":
            raise ValueError("Height is required.")

        try:
            weight_kg = float(raw_weight)
            if weight_kg <= 0 or np.isnan(weight_kg):
                raise ValueError("Weight must be a positive number.")
        except (TypeError, ValueError) as e:
            if "must be" in str(e):
                raise
            raise ValueError(f"Weight must be a valid number, got '{raw_weight}'.")

        try:
            height_cm = float(raw_height)
            if height_cm <= 0 or np.isnan(height_cm):
                raise ValueError("Height must be a positive number.")
        except (TypeError, ValueError) as e:
            if "must be" in str(e):
                raise
            raise ValueError(f"Height must be a valid number, got '{raw_height}'.")

        if height_cm < 40 or height_cm > 250:
            raise ValueError(f"Invalid height ({height_cm} cm). Height must be between 40 cm and 250 cm.")
        if weight_kg < 2 or weight_kg > 300:
            raise ValueError(f"Invalid weight ({weight_kg} kg). Weight must be between 2 kg and 300 kg.")

        height_m = height_cm / 100.0
        bmi = weight_kg / (height_m * height_m)

    min_bmi = 7.0 if age <= 12 else 10.0
    if bmi < min_bmi or bmi > 70.0 or np.isnan(bmi):
        raise ValueError(f"Invalid height/weight values resulting in abnormal BMI ({bmi:.1f} kg/m²). Please verify the patient's height and weight.")

    # 8. Pregnancy Status (0.0 or 1.0)
    is_pregnant_val = data.get("isPregnant")
    if is_pregnant_val is None:
        is_pregnant = 0.0
    elif isinstance(is_pregnant_val, (bool, int, float)):
        is_pregnant = 1.0 if bool(is_pregnant_val) else 0.0
    else:
        is_pregnant = 1.0 if str(is_pregnant_val).strip().lower() in ["true", "yes", "1", "1.0"] else 0.0

    # 9. Child Malnutrition Status (Normal=0.0, MAM=1.0, SAM=2.0)
    if age > 12:
        child_malnutrition = 0.0
    else:
        raw_growth = (
            data.get("child_malnutrition_encoded")
            if data.get("child_malnutrition_encoded") is not None
            else (
                data.get("childGrowthStatus")
                or data.get("nutritionStatus")
                or data.get("growthStatus")
                or "Normal"
            )
        )
        if isinstance(raw_growth, (int, float)):
            child_malnutrition = float(raw_growth)
        else:
            growth_str = str(raw_growth).upper()
            if "SAM" in growth_str or "SEVERE" in growth_str or "2" in growth_str:
                child_malnutrition = 2.0
            elif "MAM" in growth_str or "MODERATE" in growth_str or "1" in growth_str:
                child_malnutrition = 1.0
            else:
                child_malnutrition = 0.0

    features = np.array(
        [
            age,
            gender_encoded,
            systolic,
            diastolic,
            sugar,
            hb,
            bmi,
            is_pregnant,
            child_malnutrition,
        ],
        dtype=np.float64,
    )

    return features
