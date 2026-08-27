import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import Input from "../ui/Input";
import {
  FiUser,
  FiMapPin,
  FiActivity,
  FiDroplet,
  FiTrendingUp,
  FiCpu,
  FiSave,
} from "react-icons/fi";

const EMPTY_FORM = {
  patientName: "",
  patientId: "",
  age: "",
  gender: "",
  village: "",
  weight: "",
  height: "",
  systolic: "",
  diastolic: "",
  sugar: "",
  hb: "",
  isPregnant: false,
  childGrowthStatus: "Normal",
  vacStatus: "",
  medicalHistory: "",
  lifestyle: "",
};

const AiRiskCalculatorModal = ({
  show,
  onClose,
  onCalculate,
  patientsList = [],
}) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingAssessment, setSavingAssessment] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");

  // Reset form whenever modal opens
  useEffect(() => {
    if (show) {
      setFormData(EMPTY_FORM);
      setSelectedPatientId("");
      setLoading(false);
      setSavingAssessment(false);
      setSaveNotice("");
    }
  }, [show]);

  // Update one field
  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Live BMI calculation for user feedback
  const calculatedBmi = useMemo(() => {
    const h = Number(formData.height);
    const w = Number(formData.weight);
    if (h > 0 && w > 0) {
      const hM = h / 100;
      return (w / (hM * hM)).toFixed(1);
    }
    return null;
  }, [formData.height, formData.weight]);

  // Select an existing patient and load ONLY real values from latest clinical assessment API
  const handleSelectPatient = async (pId) => {
    setSelectedPatientId(pId);
    setSaveNotice("");

    if (!pId) {
      setFormData(EMPTY_FORM);
      return;
    }

    const selected = patientsList.find(
      (p) => String(p._id || p.id || p.patientId) === String(pId)
    );

    if (!selected) return;

    const realPatientId = selected.patientId || selected._id || selected.id || pId;

    // Initial demographic state
    const initialForm = {
      patientName:
        selected.fullName ||
        selected.name ||
        selected.patientName ||
        "",
      patientId: realPatientId,
      age: selected.age ?? selected.patientAge ?? "",
      gender: selected.gender || "",
      village: selected.village || "",
      weight: selected.weight ?? selected.weightKg ?? "",
      height: selected.height ?? selected.heightCm ?? "",
      systolic:
        selected.systolic ??
        selected.bp?.split("/")?.[0] ??
        selected.bloodPressure?.split("/")?.[0] ??
        "",
      diastolic:
        selected.diastolic ??
        selected.bp?.split("/")?.[1] ??
        selected.bloodPressure?.split("/")?.[1] ??
        "",
      sugar: selected.sugar ?? selected.bloodSugar ?? "",
      hb: selected.hb ?? selected.hemoglobin ?? "",
      isPregnant: Boolean(selected.isPregnant),
      childGrowthStatus:
        selected.childGrowthStatus ||
        selected.nutritionStatus ||
        "Normal",
      vacStatus: selected.vacStatus || "",
      medicalHistory: selected.medicalHistory || "",
      lifestyle: selected.lifestyle || "",
    };

    setFormData(initialForm);

    // Fetch latest saved clinical assessment from MongoDB
    try {
      const res = await axios.get(
        `${API_BASE_URL}/clinical-assessments/${realPatientId}/latest`
      );

      if (res.data) {
        const latest = res.data;
        setFormData((prev) => ({
          ...prev,
          height: latest.height ?? prev.height,
          weight: latest.weight ?? prev.weight,
          systolic: latest.systolic ?? prev.systolic,
          diastolic: latest.diastolic ?? prev.diastolic,
          sugar: latest.sugar ?? prev.sugar,
          hb: latest.hb ?? prev.hb,
          isPregnant:
            latest.isPregnant !== undefined
              ? Boolean(latest.isPregnant)
              : prev.isPregnant,
          childGrowthStatus:
            latest.childGrowthStatus || prev.childGrowthStatus,
          medicalHistory:
            latest.medicalHistory || prev.medicalHistory,
        }));
      }
    } catch (err) {
      // 404 means no clinical assessment recorded yet - keep clinical fields empty
      console.log("No previous clinical assessment found for patient:", realPatientId);
    }
  };

  const validateForm = () => {
    if (!formData.patientName) {
      alert("Please enter Patient Name.");
      return false;
    }

    if (!formData.patientId) {
      alert("Please enter Patient ID.");
      return false;
    }

    if (formData.age === "" || formData.age === null || formData.age === undefined) {
      alert("Please enter Age.");
      return false;
    }

    if (formData.height === "" || formData.height === null || formData.height === undefined) {
      alert("Height is required for risk assessment.");
      return false;
    }

    if (formData.weight === "" || formData.weight === null || formData.weight === undefined) {
      alert("Weight is required for risk assessment.");
      return false;
    }

    if (formData.systolic === "" || formData.systolic === null || formData.systolic === undefined) {
      alert("Please enter Systolic BP.");
      return false;
    }

    if (formData.diastolic === "" || formData.diastolic === null || formData.diastolic === undefined) {
      alert("Please enter Diastolic BP.");
      return false;
    }

    if (formData.sugar === "" || formData.sugar === null || formData.sugar === undefined) {
      alert("Please enter Fasting Blood Sugar.");
      return false;
    }

    if (formData.hb === "" || formData.hb === null || formData.hb === undefined) {
      alert("Please enter Hemoglobin.");
      return false;
    }

    if (Number(formData.age) <= 0) {
      alert("Please enter a valid age.");
      return false;
    }

    if (Number(formData.weight) <= 0) {
      alert("Please enter a valid weight.");
      return false;
    }

    if (Number(formData.height) <= 0) {
      alert("Please enter a valid height.");
      return false;
    }

    if (Number(formData.systolic) <= 0 || Number(formData.diastolic) <= 0) {
      alert("Please enter valid blood pressure values.");
      return false;
    }

    if (Number(formData.sugar) < 0) {
      alert("Please enter a valid blood sugar value.");
      return false;
    }

    if (Number(formData.hb) < 0) {
      alert("Please enter a valid hemoglobin value.");
      return false;
    }

    return true;
  };

  const hasMissingClinicalData =
    selectedPatientId !== "" &&
    (formData.height === "" ||
      formData.weight === "" ||
      formData.systolic === "" ||
      formData.diastolic === "" ||
      formData.sugar === "" ||
      formData.hb === "");

  const handleSaveAssessmentOnly = async () => {
    if (!validateForm()) return;

    try {
      setSavingAssessment(true);
      setSaveNotice("");

      const payload = {
        patientId: formData.patientId,
        patientName: formData.patientName,
        age: Number(formData.age),
        gender: formData.gender,
        village: formData.village,
        height: Number(formData.height),
        weight: Number(formData.weight),
        systolic: Number(formData.systolic),
        diastolic: Number(formData.diastolic),
        sugar: Number(formData.sugar),
        hb: Number(formData.hb),
        isPregnant: Boolean(formData.isPregnant),
        childGrowthStatus: formData.childGrowthStatus,
        medicalHistory: formData.medicalHistory,
      };

      await axios.post(`${API_BASE_URL}/clinical-assessments`, payload);
      setSaveNotice("✓ Clinical assessment saved to MongoDB successfully!");
    } catch (error) {
      console.error("Save assessment error:", error);
      alert(
        error.response?.data?.detail ||
          "Failed to save clinical assessment."
      );
    } finally {
      setSavingAssessment(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    console.log("AI RISK INPUT:", {
      patientId: formData.patientId,
      patientName: formData.patientName,
      age: formData.age,
      gender: formData.gender,
      height: formData.height,
      weight: formData.weight,
      systolic: formData.systolic,
      diastolic: formData.diastolic,
      sugar: formData.sugar,
      hb: formData.hb,
    });

    try {
      setLoading(true);

      const payload = {
        patientId: formData.patientId,
        patientName: formData.patientName,
        age: Number(formData.age),
        gender: formData.gender,
        village: formData.village,
        height: Number(formData.height),
        weight: Number(formData.weight),
        systolic: Number(formData.systolic),
        diastolic: Number(formData.diastolic),
        sugar: Number(formData.sugar),
        hb: Number(formData.hb),
        isPregnant: Boolean(formData.isPregnant),
        childGrowthStatus: formData.childGrowthStatus,
        medicalHistory: formData.medicalHistory,
      };

      // Always persist latest assessment to MongoDB before running prediction
      await axios.post(`${API_BASE_URL}/clinical-assessments`, payload);

      await onCalculate({
        ...formData,
        age: Number(formData.age),
        weight: Number(formData.weight),
        height: Number(formData.height),
        systolic: Number(formData.systolic),
        diastolic: Number(formData.diastolic),
        sugar: Number(formData.sugar),
        hb: Number(formData.hb),
        isPregnant: Boolean(formData.isPregnant),
      });

      onClose();
    } catch (error) {
      console.error("Risk assessment failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      onClose={onClose}
      title="Run Clinical AI Health Risk Assessment"
      maxWidth="720px"
    >
      <form onSubmit={handleSubmit} style={styles.form}>

        {/* Patient Selection */}
        <div style={styles.patientSelector}>
          <div style={styles.sectionTitle}>
            <FiUser />
            <span>Patient Selection</span>
          </div>

          <label style={styles.label}>
            Select Registered Patient
          </label>

          <select
            style={styles.select}
            value={selectedPatientId}
            onChange={(e) => handleSelectPatient(e.target.value)}
          >
            <option value="">-- Select Patient or Enter Manually --</option>

            {patientsList.map((patient, index) => {
              const pKey = patient._id || patient.id || index;
              return (
                <option key={pKey} value={pKey}>
                  {patient.fullName ||
                    patient.name ||
                    patient.patientName ||
                    "Unnamed Patient"}
                  {" "}
                  {patient.patientId
                    ? `(${patient.patientId})`
                    : ""}
                </option>
              );
            })}
          </select>

          {patientsList.length === 0 && (
            <div style={styles.noPatients}>
              No registered patients are available.
              Please register a patient before running
              a risk assessment.
            </div>
          )}
        </div>

        {hasMissingClinicalData && (
          <div style={styles.missingNotice}>
            ⚠️ Clinical measurements are missing for this patient. Please enter height, weight, blood pressure, blood sugar, and hemoglobin before running the AI risk assessment.
          </div>
        )}

        {/* Patient Information */}
        <div style={styles.sectionHeading}>
          Patient Information
        </div>

        <div style={styles.grid2}>
          <Input
            label="Patient Name"
            placeholder="Enter patient name"
            value={formData.patientName}
            onChange={(e) =>
              updateField("patientName", e.target.value)
            }
            icon={<FiUser />}
            required
          />

          <Input
            label="Patient ID"
            placeholder="Patient ID"
            value={formData.patientId}
            onChange={(e) =>
              updateField("patientId", e.target.value)
            }
            required
          />
        </div>

        <div style={styles.grid3}>
          <Input
            label="Age (Years)"
            type="number"
            min="0"
            value={formData.age}
            onChange={(e) =>
              updateField("age", e.target.value)
            }
            required
          />

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Gender</label>

            <select
              style={styles.select}
              value={formData.gender}
              onChange={(e) =>
                updateField("gender", e.target.value)
              }
            >
              <option value="">
                Select Gender
              </option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <Input
            label="Village"
            placeholder="Enter village"
            value={formData.village}
            onChange={(e) =>
              updateField("village", e.target.value)
            }
            icon={<FiMapPin />}
          />
        </div>

        {/* Clinical Information */}
        <div style={styles.sectionHeading}>
          Physical Vitals & Clinical Laboratory Indicators
        </div>

        <div style={styles.grid4}>
          <Input
            label="Weight (kg)"
            type="number"
            min="0"
            step="0.1"
            value={formData.weight}
            onChange={(e) =>
              updateField("weight", e.target.value)
            }
            required
          />

          <Input
            label="Height (cm)"
            type="number"
            min="0"
            step="0.1"
            value={formData.height}
            onChange={(e) =>
              updateField("height", e.target.value)
            }
            required
          />

          <Input
            label="Systolic BP"
            type="number"
            min="0"
            value={formData.systolic}
            onChange={(e) =>
              updateField("systolic", e.target.value)
            }
            icon={<FiActivity />}
            required
          />

          <Input
            label="Diastolic BP"
            type="number"
            min="0"
            value={formData.diastolic}
            onChange={(e) =>
              updateField("diastolic", e.target.value)
            }
            required
          />
        </div>

        <div style={styles.grid3}>
          <Input
            label="Fasting Blood Sugar"
            type="number"
            min="0"
            step="0.1"
            value={formData.sugar}
            onChange={(e) =>
              updateField("sugar", e.target.value)
            }
            icon={<FiTrendingUp />}
            required
          />

          <Input
            label="Hemoglobin (g/dL)"
            type="number"
            min="0"
            step="0.1"
            value={formData.hb}
            onChange={(e) =>
              updateField("hb", e.target.value)
            }
            icon={<FiDroplet />}
            required
          />

          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              Pregnancy Status
            </label>

            <select
              style={styles.select}
              value={formData.isPregnant ? "yes" : "no"}
              onChange={(e) =>
                updateField(
                  "isPregnant",
                  e.target.value === "yes"
                )
              }
            >
              <option value="no">
                Non-Pregnant
              </option>

              <option value="yes">
                Pregnant
              </option>
            </select>
          </div>
        </div>

        {/* Additional Information */}
        <div style={styles.grid2}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>
              Child Growth Status
            </label>

            <select
              style={styles.select}
              value={formData.childGrowthStatus}
              onChange={(e) =>
                updateField(
                  "childGrowthStatus",
                  e.target.value
                )
              }
            >
              <option value="Normal">
                Normal Growth
              </option>

              <option value="MAM (Moderate Underweight)">
                MAM
              </option>

              <option value="SAM (Severe Acute Malnutrition)">
                SAM
              </option>
            </select>
          </div>

          <Input
            label="Medical History / Comorbidities"
            placeholder="Enter relevant history"
            value={formData.medicalHistory}
            onChange={(e) =>
              updateField(
                "medicalHistory",
                e.target.value
              )
            }
          />
        </div>

        {/* Live Calculated BMI Display */}
        {calculatedBmi && (
          <div style={styles.bmiDisplay}>
            <strong>Calculated BMI:</strong> {calculatedBmi} kg/m²
          </div>
        )}

        {saveNotice && (
          <div style={styles.saveSuccessNotice}>
            {saveNotice}
          </div>
        )}

        {/* Disclaimer */}
        <div style={styles.disclaimer}>
          <strong>Important:</strong> AI-assisted risk
          assessment is for decision support only. This is
          not a medical diagnosis. Clinical evaluation by a
          qualified healthcare professional is required.
        </div>

        {/* Footer */}
        <div style={styles.modalFooter}>
          <Button
            variant="outline"
            size="md"
            onClick={onClose}
            type="button"
          >
            Cancel
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={<FiSave />}
            loading={savingAssessment}
            type="button"
            onClick={handleSaveAssessmentOnly}
          >
            Save Clinical Assessment
          </Button>

          <Button
            variant="primary"
            size="md"
            icon={<FiCpu />}
            loading={loading}
            type="submit"
          >
            Run AI Risk Assessment
          </Button>
        </div>
      </form>

      <style>
        {`
          @media (max-width: 768px) {
            .ai-risk-modal-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>
    </Modal>
  );
};

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    width: "100%",
    boxSizing: "border-box",
  },

  patientSelector: {
    padding: "14px",
    borderRadius: "12px",
    background: "#F5F9FC",
    border: "1px solid #E1E8ED",
  },

  sectionTitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "15px",
    fontWeight: "800",
    color: "#1976D2",
    marginBottom: "12px",
  },

  sectionHeading: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#1976D2",
    borderBottom: "1px solid #ECEFF1",
    paddingBottom: "6px",
    marginTop: "6px",
  },

  grid2: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "14px",
  },

  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "14px",
  },

  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "12px",
  },

  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    minWidth: 0,
  },

  label: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
  },

  select: {
    width: "100%",
    minWidth: 0,
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    fontSize: "14px",
    color: "#37474F",
    outline: "none",
    boxSizing: "border-box",
  },

  noPatients: {
    marginTop: "10px",
    padding: "10px",
    borderRadius: "8px",
    background: "#FFF8E1",
    color: "#795548",
    fontSize: "13px",
  },

  missingNotice: {
    backgroundColor: "#FFF3E0",
    color: "#E65100",
    border: "1px solid #FFE0B2",
    borderRadius: "8px",
    padding: "12px 16px",
    fontSize: "13px",
    fontWeight: "600",
    lineHeight: "1.5",
    marginBottom: "16px",
  },

  bmiDisplay: {
    padding: "10px 14px",
    borderRadius: "8px",
    backgroundColor: "#E8F5E9",
    border: "1px solid #C8E6C9",
    color: "#2E7D32",
    fontSize: "13px",
    fontWeight: "600",
  },

  saveSuccessNotice: {
    padding: "10px 14px",
    borderRadius: "8px",
    backgroundColor: "#E3F2FD",
    border: "1px solid #BBDEFB",
    color: "#1565C0",
    fontSize: "13px",
    fontWeight: "600",
  },

  disclaimer: {
    padding: "12px",
    borderRadius: "10px",
    background: "#FFF8E1",
    border: "1px solid #FFE082",
    color: "#5D4037",
    fontSize: "12px",
    lineHeight: "1.5",
  },

  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "16px",
    paddingTop: "14px",
    borderTop: "1px solid #ECEFF1",
  },
};

export default AiRiskCalculatorModal;