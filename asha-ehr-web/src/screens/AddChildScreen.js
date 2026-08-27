import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiSave, FiUser, FiActivity } from "react-icons/fi";
import Toast from "../components/reports/Toast";
import { handleFormSave } from "../utils/offlineEngine";
import { API_BASE_URL } from "../config";

import { VACCINATION_MAP, suggestStageFromAge } from "../components/child/ChildFormModal";

function AddChildScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [formData, setFormData] = useState({
    childName: "",
    gender: "Male",
    ageMonths: "",
    dob: "",
    motherName: "",
    village: "",
    bloodGroup: "A+",
    birthWeight: "3.0",
    currentWeight: "",
    height: "",
    nutritionStatus: "Normal",
    vaccinationStatus: "Pending",
    vaccinationStage: "Birth",
    nextVaccine: "BCG",
    customVaccine: "",
    nextVaccineDate: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
    allergies: "",
    medicalHistory: "",
    medications: "",
    doctorNotes: "",
  });

  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const handleChange = (field, value) => {
    const updated = { ...formData, [field]: value };

    if (field === "dob" && value) {
      const dobDate = new Date(value);
      const today = new Date();
      let months = (today.getFullYear() - dobDate.getFullYear()) * 12 + (today.getMonth() - dobDate.getMonth());
      if (months < 0) months = 0;
      updated.ageMonths = String(months);
      const suggested = suggestStageFromAge(months);
      updated.vaccinationStage = suggested;
      const stageVaccines = VACCINATION_MAP[suggested] || [];
      if (!stageVaccines.includes(updated.nextVaccine)) {
        updated.nextVaccine = stageVaccines[0] || "BCG";
      }
    }

    if (field === "ageMonths" && value !== "") {
      const suggested = suggestStageFromAge(value);
      updated.vaccinationStage = suggested;
      const stageVaccines = VACCINATION_MAP[suggested] || [];
      if (!stageVaccines.includes(updated.nextVaccine)) {
        updated.nextVaccine = stageVaccines[0] || "BCG";
      }
    }

    if (field === "vaccinationStage") {
      const availableVaccines = VACCINATION_MAP[value] || [];
      updated.nextVaccine = availableVaccines[0] || "BCG";
      updated.customVaccine = "";
    }

    if (field === "currentWeight" || field === "height") {
      const wt = Number(field === "currentWeight" ? value : updated.currentWeight);
      const age = Number(updated.ageMonths || 12);
      if (wt > 0) {
        let status = "Normal";
        if (age <= 12 && wt < 6.0) status = "Severe";
        else if (age <= 12 && wt < 7.5) status = "Moderate";
        else if (age <= 24 && wt < 8.5) status = "Severe";
        else if (age <= 24 && wt < 10.0) status = "Moderate";
        else if (age <= 60 && wt < 11.0) status = "Severe";
        else if (age <= 60 && wt < 13.0) status = "Moderate";
        updated.nutritionStatus = status;
      }
    }

    setFormData(updated);
  };

  const validate = () => {
    const errs = {};
    if (!formData.childName.trim()) errs.childName = "Child Name is required";
    if (!formData.motherName.trim()) errs.motherName = "Mother Name is required";
    if (!formData.village.trim()) errs.village = "Village is required";
    if (!formData.ageMonths || Number(formData.ageMonths) < 0)
      errs.ageMonths = "Valid age in months is required";
    if (!formData.currentWeight || Number(formData.currentWeight) <= 0)
      errs.currentWeight = "Valid current weight is required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const finalVaccine =
        formData.nextVaccine === "Custom"
          ? (formData.customVaccine || "Custom Vaccine").trim()
          : formData.nextVaccine;

      const payload = {
        ...formData,
        workerId,
        nextVaccine: finalVaccine,
        vaccinationStage: formData.vaccinationStage || "Birth",
        ageMonths: Number(formData.ageMonths),
        birthWeight: Number(formData.birthWeight || 0),
        currentWeight: Number(formData.currentWeight || 0),
        height: Number(formData.height || 0),
        weight: Number(formData.currentWeight || 0),
      };

      const token = localStorage.getItem("token");
      const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const result = await handleFormSave({
        category: "child_health",
        onlineEndpoint: `${API_BASE_URL}/add-child`,
        payload,
        title: "Child Health Registration",
        patientName: formData.childName.trim(),
        authHeaders: authConfig,
      });

      if (result.isOffline) {
        showToast("Saved Offline. Record queued in IndexedDB.", "warning");
      } else {
        showToast("Child record added successfully.", "success");
      }
      setTimeout(() => navigate("/children", { state: { refresh: true } }), 1000);
    } catch (err) {
      console.error(err);
      showToast("Failed to Save Child Record.", "error");
    }
  };

  return (
    <div style={styles.container}>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <div style={styles.card}>
        <div style={styles.headerRow}>
          <button style={styles.backBtn} onClick={() => navigate("/children")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Dashboard
          </button>
          <h1 style={styles.title}>👶 Add New Child Record</h1>
        </div>

        <form onSubmit={handleSave}>
          <div style={styles.sectionHeader}>
            <FiUser style={{ marginRight: 6, color: "#1976D2" }} /> Demographics & Parent Details
          </div>

          <div style={styles.grid2}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Child Full Name <span style={styles.req}>*</span>
              </label>
              <input
                type="text"
                placeholder="Child Name"
                value={formData.childName}
                onChange={(e) => handleChange("childName", e.target.value)}
                style={{
                  ...styles.input,
                  borderColor: errors.childName ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.childName && <span style={styles.errText}>{errors.childName}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Mother Name <span style={styles.req}>*</span>
              </label>
              <input
                type="text"
                placeholder="Mother Name"
                value={formData.motherName}
                onChange={(e) => handleChange("motherName", e.target.value)}
                style={{
                  ...styles.input,
                  borderColor: errors.motherName ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.motherName && <span style={styles.errText}>{errors.motherName}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => handleChange("gender", e.target.value)}
                style={styles.select}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Village <span style={styles.req}>*</span>
              </label>
              <input
                type="text"
                placeholder="Village"
                value={formData.village}
                onChange={(e) => handleChange("village", e.target.value)}
                style={{
                  ...styles.input,
                  borderColor: errors.village ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.village && <span style={styles.errText}>{errors.village}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Age (Months) <span style={styles.req}>*</span>
              </label>
              <input
                type="number"
                placeholder="Age in Months"
                value={formData.ageMonths}
                onChange={(e) => handleChange("ageMonths", e.target.value)}
                style={{
                  ...styles.input,
                  borderColor: errors.ageMonths ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.ageMonths && <span style={styles.errText}>{errors.ageMonths}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Date of Birth (DOB)</label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => handleChange("dob", e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.sectionHeader}>
            <FiActivity style={{ marginRight: 6, color: "#1976D2" }} /> Physical Measurements & Nutrition
          </div>

          <div style={styles.grid3}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Birth Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                placeholder="Birth Weight"
                value={formData.birthWeight}
                onChange={(e) => handleChange("birthWeight", e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                Current Weight (kg) <span style={styles.req}>*</span>
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Current Weight"
                value={formData.currentWeight}
                onChange={(e) => handleChange("currentWeight", e.target.value)}
                style={{
                  ...styles.input,
                  borderColor: errors.currentWeight ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.currentWeight && <span style={styles.errText}>{errors.currentWeight}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Height (cm)</label>
              <input
                type="number"
                step="0.1"
                placeholder="Height"
                value={formData.height}
                onChange={(e) => handleChange("height", e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Nutrition Status</label>
              <select
                value={formData.nutritionStatus}
                onChange={(e) => handleChange("nutritionStatus", e.target.value)}
                style={styles.select}
              >
                <option value="Normal">Normal 🟢</option>
                <option value="Moderate">Moderate 🟠</option>
                <option value="Severe">Severe 🔴</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Vaccination Status</label>
              <select
                value={formData.vaccinationStatus}
                onChange={(e) => handleChange("vaccinationStatus", e.target.value)}
                style={styles.select}
              >
                <option value="Pending">Pending ⏳</option>
                <option value="Completed">Completed 🟢</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Vaccination Stage</label>
              <select
                value={formData.vaccinationStage || "Birth"}
                onChange={(e) => handleChange("vaccinationStage", e.target.value)}
                style={styles.select}
              >
                <option value="Birth">Birth (0-1 Month)</option>
                <option value="2 Months">2 Months</option>
                <option value="4 Months">4 Months</option>
                <option value="6 Months">6 Months</option>
                <option value="9 Months">9 Months</option>
                <option value="16-24 Months">16-24 Months</option>
                <option value="5 Years">5 Years</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Vaccine Name</label>
              <select
                value={formData.nextVaccine}
                onChange={(e) => handleChange("nextVaccine", e.target.value)}
                style={styles.select}
              >
                {(VACCINATION_MAP[formData.vaccinationStage] || VACCINATION_MAP["Birth"]).map((v, i) => (
                  <option key={i} value={v}>
                    {v}
                  </option>
                ))}
                <option value="Custom">Custom / Other Vaccine...</option>
              </select>
            </div>

            {formData.nextVaccine === "Custom" && (
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Custom Vaccine Name</label>
                <input
                  type="text"
                  placeholder="Enter custom vaccine name"
                  value={formData.customVaccine || ""}
                  onChange={(e) => handleChange("customVaccine", e.target.value)}
                  style={styles.input}
                />
              </div>
            )}

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Next Vaccine Date</label>
              <input
                type="date"
                value={formData.nextVaccineDate}
                onChange={(e) => handleChange("nextVaccineDate", e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <button type="submit" style={styles.saveBtn}>
            <FiSave style={{ marginRight: 8, fontSize: 18 }} /> Save Child Record
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F4F8FC",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "30px 20px",
  },
  card: {
    width: "780px",
    maxWidth: "100%",
    backgroundColor: "#FFFFFF",
    padding: "35px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    border: "1px solid #ECEFF1",
  },
  headerRow: {
    marginBottom: "24px",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#1976D2",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    marginBottom: "10px",
  },
  title: {
    color: "#0D47A1",
    fontSize: "24px",
    fontWeight: "700",
    margin: 0,
  },
  sectionHeader: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
    marginBottom: "14px",
    marginTop: "10px",
    display: "flex",
    alignItems: "center",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
    marginBottom: "18px",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
    marginBottom: "18px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#37474F",
    marginBottom: "6px",
  },
  req: {
    color: "#D32F2F",
  },
  input: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    outline: "none",
  },
  select: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    outline: "none",
    cursor: "pointer",
  },
  errText: {
    fontSize: "11px",
    color: "#D32F2F",
    marginTop: "3px",
    fontWeight: "600",
  },
  saveBtn: {
    width: "100%",
    padding: "14px",
    marginTop: "20px",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default AddChildScreen;