// Helper functions for AI Risk Data processing & normalization

export const normalizeRiskLevel = (record) => {
  if (!record) return "LOW";
  const raw = (
    record.riskLevel ||
    record.overallLevel ||
    record.risk_level ||
    record.overall_level ||
    record.assessment?.overallLevel ||
    record.assessment?.riskLevel ||
    record.assessment?.overall_level ||
    record.assessment?.risk_level ||
    ""
  ).toString().toUpperCase().trim();

  if (raw.includes("HIGH")) return "HIGH";
  if (raw.includes("MED") || raw.includes("MODERATE")) return "MEDIUM";
  return "LOW";
};

export const getDisplayRiskLevel = (record) => {
  const normalized = normalizeRiskLevel(record);
  if (normalized === "HIGH") return "High";
  if (normalized === "MEDIUM") return "Moderate";
  return "Low";
};

export const getPatientType = (record) => {
  if (record.patientType) return record.patientType;
  if (record.isPregnant === true || record.isPregnant === "true" || String(record.isPregnant).toLowerCase() === "yes") return "Maternal Health";
  if ((record.childGrowthStatus && record.childGrowthStatus !== "Normal" && record.childGrowthStatus !== "Normal Growth") || (record.age && parseFloat(record.age) <= 12)) return "Child Health";
  return "General Patient";
};

export const getUniqueAssessments = (records) => {
  if (!Array.isArray(records)) return [];
  const map = new Map();
  records.forEach((record) => {
    // Composite key for deduplicating identical seed duplicate inserts
    const compositeKey = `${record._id || record.id || record.assessmentId || record.assessment?.id || record.patientId || record.patientName}_${record.createdAt || record.analyzedAt}_${record.overallScore}`;

    if (!map.has(compositeKey)) {
      map.set(compositeKey, record);
    }
  });
  return Array.from(map.values());
};

export const getDiseaseRiskLevel = (record, disease) => {
  if (!record || !disease) return null;
  const d = disease.toLowerCase().trim();
  const risks =
    record.disease_risks ||
    record.assessment?.risks ||
    record.assessment?.disease_risks ||
    record.risks ||
    {};

  if (d.includes("diabetes")) {
    const sugar = record.sugar !== undefined && record.sugar !== null && record.sugar !== "" ? parseFloat(record.sugar) : null;
    if (sugar !== null && !isNaN(sugar) && sugar >= 126) return "High";
    const lvl = risks.diabetes?.level || risks.diabetes?.riskLevel;
    if (lvl) return lvl;
    const cond = (record.possibleCondition || record.assessment?.possibleCondition || "").toLowerCase();
    if (cond.includes("diabetes") || cond.includes("sugar")) return "High";
  }

  if (d.includes("hypertension") || d.includes("bp")) {
    const sys = record.systolic !== undefined && record.systolic !== null && record.systolic !== "" ? parseFloat(record.systolic) : null;
    const dia = record.diastolic !== undefined && record.diastolic !== null && record.diastolic !== "" ? parseFloat(record.diastolic) : null;
    if ((sys !== null && !isNaN(sys) && sys >= 140) || (dia !== null && !isNaN(dia) && dia >= 90)) return "High";
    const lvl = risks.hypertension?.level || risks.hypertension?.riskLevel;
    if (lvl) return lvl;
    const cond = (record.possibleCondition || record.assessment?.possibleCondition || "").toLowerCase();
    if (cond.includes("hypertension") || cond.includes("blood pressure")) return "High";
  }

  if (d.includes("anemia") || d.includes("hb")) {
    const hb = record.hb !== undefined && record.hb !== null && record.hb !== "" ? parseFloat(record.hb) : null;
    if (hb !== null && !isNaN(hb) && hb > 0 && hb < 11.0) return "High";
    const lvl = risks.anemia?.level || risks.anemia?.riskLevel;
    if (lvl) return lvl;
    const cond = (record.possibleCondition || record.assessment?.possibleCondition || "").toLowerCase();
    if (cond.includes("anemia")) return "High";
  }

  if (d.includes("obesity") || d.includes("bmi")) {
    const bmi = record.bmi || record.assessment?.bmi;
    if (bmi && parseFloat(bmi) >= 25.0) return "High";
    const lvl = risks.obesity?.level || risks.obesity?.riskLevel;
    if (lvl) return lvl;
    const cond = (record.possibleCondition || record.assessment?.possibleCondition || "").toLowerCase();
    if (cond.includes("obesity") || cond.includes("overweight")) return "High";
  }

  if (d.includes("maternal") || d.includes("pregnancy")) {
    if (record.isPregnant === true || record.isPregnant === "true" || String(record.isPregnant).toLowerCase() === "yes") return "High";
    const lvl = risks.maternal?.level || risks.maternal?.riskLevel;
    if (lvl) return lvl;
    const cond = (record.possibleCondition || record.assessment?.possibleCondition || "").toLowerCase();
    if (cond.includes("pregnancy") || cond.includes("maternal") || cond.includes("preeclampsia") || cond.includes("anc")) return "High";
  }

  if (d.includes("malnutrition") || d.includes("child")) {
    const status = record.childGrowthStatus || record.nutritionStatus;
    if (status && status !== "Normal" && status !== "Normal Growth") return "High";
    const lvl = risks.child?.level || risks.child?.riskLevel;
    if (lvl) return lvl;
    const cond = (record.possibleCondition || record.assessment?.possibleCondition || "").toLowerCase();
    if (cond.includes("malnutrition") || cond.includes("sam") || cond.includes("mam")) return "High";
  }

  return null;
};

export const matchesDiseaseFilter = (record, selectedDisease) => {
  if (!selectedDisease || selectedDisease === "all") return true;
  const level = getDiseaseRiskLevel(record, selectedDisease);
  if (!level) return false;
  const l = String(level).toLowerCase().trim();
  return (
    l.includes("high") ||
    l.includes("mod") ||
    l.includes("med") ||
    l.includes("risk") ||
    l.includes("yes") ||
    l === "true"
  );
};

export const isPregnancyRiskRecord = (record) => matchesDiseaseFilter(record, "Maternal Health");
export const isChildMalnutritionRiskRecord = (record) => matchesDiseaseFilter(record, "Child Malnutrition");
export const isAnemiaRiskRecord = (record) => matchesDiseaseFilter(record, "Anemia");
export const isHypertensionRiskRecord = (record) => matchesDiseaseFilter(record, "Hypertension");
export const isDiabetesRiskRecord = (record) => matchesDiseaseFilter(record, "Diabetes");
export const isObesityRiskRecord = (record) => matchesDiseaseFilter(record, "Obesity");
