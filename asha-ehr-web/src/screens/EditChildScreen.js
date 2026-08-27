import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useLocation, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiSave, FiUser, FiActivity } from "react-icons/fi";
import Toast from "../components/reports/Toast";

function EditChildScreen() {
  const location = useLocation();
  const navigate = useNavigate();

  const child = location.state;

  const [formData, setFormData] = useState({
    childName: child?.childName || "",
    gender: child?.gender || "Male",
    ageMonths: child?.ageMonths !== undefined ? String(child.ageMonths) : "",
    dob: child?.dob || "",
    motherName: child?.motherName || child?.parentName || "",
    village: child?.village || "",
    bloodGroup: child?.bloodGroup || "A+",
    birthWeight: child?.birthWeight !== undefined ? String(child.birthWeight) : "",
    currentWeight: child?.currentWeight !== undefined ? String(child.currentWeight) : child?.weight !== undefined ? String(child.weight) : "",
    height: child?.height !== undefined ? String(child.height) : "",
    nutritionStatus: child?.nutritionStatus || "Normal",
    vaccinationStatus: child?.vaccinationStatus || "Pending",
    nextVaccine: child?.nextVaccine || "",
    nextVaccineDate: child?.nextVaccineDate || "",
    allergies: child?.allergies || "",
    medicalHistory: child?.medicalHistory || "",
    medications: child?.medications || "",
    doctorNotes: child?.doctorNotes || "",
  });

  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  if (!child) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{ color: "#D32F2F" }}>No Child Record Specified</h2>
          <button style={styles.backBtn} onClick={() => navigate("/children")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (field, value) => {
    const updated = { ...formData, [field]: value };

    if (field === "dob" && value) {
      const dobDate = new Date(value);
      const today = new Date();
      let months = (today.getFullYear() - dobDate.getFullYear()) * 12 + (today.getMonth() - dobDate.getMonth());
      if (months < 0) months = 0;
      updated.ageMonths = String(months);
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

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const payload = {
        ...formData,
        ageMonths: Number(formData.ageMonths),
        birthWeight: Number(formData.birthWeight || 0),
        currentWeight: Number(formData.currentWeight || 0),
        height: Number(formData.height || 0),
        weight: Number(formData.currentWeight || 0),
      };

      await axios.put(`${API_BASE_URL}/update-child/${child._id}`, payload);
      showToast("Child Record Updated Successfully!", "success");
      setTimeout(() => navigate("/children"), 1200);
    } catch (err) {
      console.error(err);
      showToast("Failed to Update Record.", "error");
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
          <h1 style={styles.title}>✏️ Edit Child Record ({child.childName})</h1>
        </div>

        <form onSubmit={handleUpdate}>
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
              <label style={styles.label}>Next Vaccine</label>
              <input
                type="text"
                value={formData.nextVaccine}
                onChange={(e) => handleChange("nextVaccine", e.target.value)}
                style={styles.input}
              />
            </div>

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
            <FiSave style={{ marginRight: 8, fontSize: 18 }} /> Update Child Record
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

export default EditChildScreen;