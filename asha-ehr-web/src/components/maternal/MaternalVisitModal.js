import React, { useState, useEffect, useRef } from "react";
import { FiX, FiSave, FiHeart, FiCalendar, FiAlertCircle } from "react-icons/fi";

const MaternalVisitModal = ({ isOpen, mother = {}, initialVisit = null, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    visitDate: new Date().toISOString().substring(0, 10),
    gestationalAge: "",
    weight: "",
    bloodPressure: "",
    hemoglobin: "",
    bloodSugar: "",
    urineProtein: "Nil",
    fetalHeartRate: "",
    ironTabletsGiven: 30,
    calciumTabletsGiven: 30,
    ttVaccine: false,
    highRiskFlag: false,
    doctorAdvice: "",
    followUpDate: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const firstErrorRef = useRef(null);

  useEffect(() => {
    if (initialVisit) {
      setFormData({
        visitDate: initialVisit.visitDate || new Date().toISOString().substring(0, 10),
        gestationalAge: initialVisit.gestationalAge || "",
        weight: initialVisit.weight || "",
        bloodPressure: initialVisit.bloodPressure || "",
        hemoglobin: initialVisit.hemoglobin || "",
        bloodSugar: initialVisit.bloodSugar || "",
        urineProtein: initialVisit.urineProtein || "Nil",
        fetalHeartRate: initialVisit.fetalHeartRate || "",
        ironTabletsGiven: initialVisit.ironTabletsGiven ?? 30,
        calciumTabletsGiven: initialVisit.calciumTabletsGiven ?? 30,
        ttVaccine: !!initialVisit.ttVaccine,
        highRiskFlag: !!initialVisit.highRiskFlag,
        doctorAdvice: initialVisit.doctorAdvice || "",
        followUpDate: initialVisit.followUpDate || "",
        notes: initialVisit.notes || "",
      });
    } else {
      setFormData({
        visitDate: new Date().toISOString().substring(0, 10),
        gestationalAge: mother.gestationalAge || "",
        weight: mother.weight || "",
        bloodPressure: mother.bloodPressure || "",
        hemoglobin: "",
        bloodSugar: "",
        urineProtein: "Nil",
        fetalHeartRate: "",
        ironTabletsGiven: 30,
        calciumTabletsGiven: 30,
        ttVaccine: false,
        highRiskFlag: mother.riskLevel === "High" || mother.highRisk || false,
        doctorAdvice: "",
        followUpDate: "",
        notes: "",
      });
    }
    setErrors({});
  }, [initialVisit, mother, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.gestationalAge.toString().trim()) {
      newErrors.gestationalAge = "Gestational Age (weeks) is required.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      if (firstErrorRef.current) {
        firstErrorRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    onSave({
      maternalId: mother.maternalId || mother.motherId || mother._id,
      workerId: localStorage.getItem("workerId") || "ASH-1001",
      workerName: localStorage.getItem("fullName") || "ASHA Worker",
      ...formData,
    });
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <FiHeart style={{ fontSize: "22px", color: "#E91E63" }} />
            <div>
              <h3 style={styles.title}>
                {initialVisit ? "Edit ANC Visit" : "New ANC Visit Checkup"}
              </h3>
              <p style={styles.subtitle}>
                Mother: <strong>{mother.motherName || mother.name || "Mother"}</strong> ({mother.maternalId || mother.motherId || mother._id})
              </p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.grid}>
            {/* Visit Date */}
            <div style={styles.formGroup}>
              <label style={styles.label}>
                <FiCalendar style={{ marginRight: 4 }} /> Visit Date
              </label>
              <input
                type="date"
                name="visitDate"
                value={formData.visitDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            {/* Gestational Age */}
            <div
              style={styles.formGroup}
              ref={errors.gestationalAge ? firstErrorRef : null}
            >
              <label style={styles.label}>
                Gestational Age (Weeks) <span style={{ color: "#D32F2F" }}>*</span>
              </label>
              <input
                type="text"
                name="gestationalAge"
                value={formData.gestationalAge}
                onChange={handleChange}
                placeholder="e.g. 24 weeks"
                style={{
                  ...styles.input,
                  borderColor: errors.gestationalAge ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.gestationalAge && (
                <span style={styles.errorText}>
                  <FiAlertCircle style={{ marginRight: 4 }} /> {errors.gestationalAge}
                </span>
              )}
            </div>

            {/* Weight & BP */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Maternal Weight (kg)</label>
              <input
                type="text"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder="e.g. 58 kg"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Blood Pressure (mmHg)</label>
              <input
                type="text"
                name="bloodPressure"
                value={formData.bloodPressure}
                onChange={handleChange}
                placeholder="e.g. 110/70"
                style={styles.input}
              />
            </div>

            {/* Lab Vitals */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Hemoglobin (g/dL)</label>
              <input
                type="text"
                name="hemoglobin"
                value={formData.hemoglobin}
                onChange={handleChange}
                placeholder="e.g. 11.5 g/dL"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Fetal Heart Rate (bpm)</label>
              <input
                type="text"
                name="fetalHeartRate"
                value={formData.fetalHeartRate}
                onChange={handleChange}
                placeholder="e.g. 140 bpm"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Blood Sugar (mg/dL)</label>
              <input
                type="text"
                name="bloodSugar"
                value={formData.bloodSugar}
                onChange={handleChange}
                placeholder="e.g. 95 mg/dL"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Urine Protein</label>
              <select
                name="urineProtein"
                value={formData.urineProtein}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="Nil">Nil</option>
                <option value="Trace">Trace</option>
                <option value="1+">1+</option>
                <option value="2+">2+</option>
                <option value="3+">3+</option>
              </select>
            </div>

            {/* Supplements */}
            <div style={styles.formGroup}>
              <label style={styles.label}>IFA Tablets Issued</label>
              <input
                type="number"
                name="ironTabletsGiven"
                value={formData.ironTabletsGiven}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Calcium Tablets Issued</label>
              <input
                type="number"
                name="calciumTabletsGiven"
                value={formData.calciumTabletsGiven}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            {/* Checkboxes */}
            <div style={{ ...styles.formGroupFull, flexDirection: "row", gap: "24px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700" }}>
                <input
                  type="checkbox"
                  name="ttVaccine"
                  checked={formData.ttVaccine}
                  onChange={handleChange}
                />
                TT / Td Vaccine Administered
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700", color: "#D32F2F" }}>
                <input
                  type="checkbox"
                  name="highRiskFlag"
                  checked={formData.highRiskFlag}
                  onChange={handleChange}
                />
                Flag as High-Risk Pregnancy
              </label>
            </div>

            {/* Advice & Notes */}
            <div style={styles.formGroupFull}>
              <label style={styles.label}>Doctor's Advice & Care Plan</label>
              <textarea
                name="doctorAdvice"
                value={formData.doctorAdvice}
                onChange={handleChange}
                placeholder="e.g. Continue IFA & Calcium, high-protein diet, rest"
                rows="2"
                style={styles.textarea}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Next ANC Follow-up Date</label>
              <input
                type="date"
                name="followUpDate"
                value={formData.followUpDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Notes</label>
              <input
                type="text"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional notes"
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.footer}>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn}>
              <FiSave style={{ marginRight: 6 }} /> Save ANC Visit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1200,
    padding: "16px",
  },
  modal: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "680px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: "1px solid #ECEFF1",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  title: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#880E4F",
    margin: 0,
  },
  subtitle: {
    fontSize: "13px",
    color: "#546E7A",
    margin: 0,
  },
  closeBtn: {
    border: "none",
    background: "none",
    fontSize: "20px",
    color: "#78909C",
    cursor: "pointer",
  },
  form: {
    padding: "24px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  formGroupFull: {
    gridColumn: "1 / -1",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#37474F",
    display: "flex",
    alignItems: "center",
  },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    outline: "none",
  },
  select: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    backgroundColor: "#FFF",
    outline: "none",
  },
  textarea: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    outline: "none",
    fontFamily: "inherit",
  },
  errorText: {
    fontSize: "11px",
    color: "#D32F2F",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "24px",
    paddingTop: "16px",
    borderTop: "1px solid #ECEFF1",
  },
  cancelBtn: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFF",
    color: "#546E7A",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
  },
  submitBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#E91E63",
    color: "#FFF",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
};

export default MaternalVisitModal;
