import React, { useState, useEffect, useRef } from "react";
import { FiX, FiSave, FiSmile, FiCalendar, FiAlertCircle } from "react-icons/fi";

const ChildVisitModal = ({ isOpen, child = {}, initialVisit = null, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    visitDate: new Date().toISOString().substring(0, 10),
    weight: "",
    height: "",
    headCircumference: "",
    nutritionStatus: "Normal",
    vaccinationsGiven: "",
    vitaminA: false,
    deworming: false,
    developmentMilestones: "",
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
        weight: initialVisit.weight || "",
        height: initialVisit.height || "",
        headCircumference: initialVisit.headCircumference || "",
        nutritionStatus: initialVisit.nutritionStatus || "Normal",
        vaccinationsGiven: Array.isArray(initialVisit.vaccinationsGiven)
          ? initialVisit.vaccinationsGiven.join(", ")
          : initialVisit.vaccinationsGiven || "",
        vitaminA: !!initialVisit.vitaminA,
        deworming: !!initialVisit.deworming,
        developmentMilestones: initialVisit.developmentMilestones || "",
        doctorAdvice: initialVisit.doctorAdvice || "",
        followUpDate: initialVisit.followUpDate || "",
        notes: initialVisit.notes || "",
      });
    } else {
      setFormData({
        visitDate: new Date().toISOString().substring(0, 10),
        weight: child.weight || "",
        height: child.height || "",
        headCircumference: "",
        nutritionStatus: child.nutritionStatus || "Normal",
        vaccinationsGiven: "",
        vitaminA: false,
        deworming: false,
        developmentMilestones: "",
        doctorAdvice: "",
        followUpDate: "",
        notes: "",
      });
    }
    setErrors({});
  }, [initialVisit, child, isOpen]);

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
    if (!formData.weight.toString().trim()) {
      newErrors.weight = "Child Weight (kg) is required.";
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

    const vaccArray = formData.vaccinationsGiven
      ? formData.vaccinationsGiven.split(",").map((v) => v.trim()).filter(Boolean)
      : [];

    onSave({
      childId: child.childId || child._id,
      workerId: localStorage.getItem("workerId") || "ASH-1001",
      workerName: localStorage.getItem("fullName") || "ASHA Worker",
      ...formData,
      vaccinationsGiven: vaccArray,
    });
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <FiSmile style={{ fontSize: "22px", color: "#2E7D32" }} />
            <div>
              <h3 style={styles.title}>
                {initialVisit ? "Edit Growth Visit" : "New Child Growth Checkup"}
              </h3>
              <p style={styles.subtitle}>
                Child: <strong>{child.childName || child.name || "Child"}</strong> ({child.childId || child._id})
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

            {/* Nutrition Status */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Nutrition Status</label>
              <select
                name="nutritionStatus"
                value={formData.nutritionStatus}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="Normal">Normal Growth</option>
                <option value="Moderately Malnourished (MAM)">Moderately Malnourished (MAM)</option>
                <option value="Severely Malnourished (SAM)">Severely Malnourished (SAM)</option>
                <option value="Overweight">Overweight</option>
              </select>
            </div>

            {/* Weight */}
            <div
              style={styles.formGroup}
              ref={errors.weight ? firstErrorRef : null}
            >
              <label style={styles.label}>
                Weight (kg) <span style={{ color: "#D32F2F" }}>*</span>
              </label>
              <input
                type="text"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder="e.g. 12.5 kg"
                style={{
                  ...styles.input,
                  borderColor: errors.weight ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.weight && (
                <span style={styles.errorText}>
                  <FiAlertCircle style={{ marginRight: 4 }} /> {errors.weight}
                </span>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Height / Length (cm)</label>
              <input
                type="text"
                name="height"
                value={formData.height}
                onChange={handleChange}
                placeholder="e.g. 85 cm"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Head Circumference (cm)</label>
              <input
                type="text"
                name="headCircumference"
                value={formData.headCircumference}
                onChange={handleChange}
                placeholder="e.g. 46 cm"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Vaccinations Administered</label>
              <input
                type="text"
                name="vaccinationsGiven"
                value={formData.vaccinationsGiven}
                onChange={handleChange}
                placeholder="e.g. DPT Booster, OPV 3, Pentavalent"
                style={styles.input}
              />
            </div>

            {/* Checkboxes */}
            <div style={{ ...styles.formGroupFull, flexDirection: "row", gap: "24px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700" }}>
                <input
                  type="checkbox"
                  name="vitaminA"
                  checked={formData.vitaminA}
                  onChange={handleChange}
                />
                Vitamin A Dose Administered
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "700" }}>
                <input
                  type="checkbox"
                  name="deworming"
                  checked={formData.deworming}
                  onChange={handleChange}
                />
                Deworming Tablet Administered
              </label>
            </div>

            {/* Development Milestones */}
            <div style={styles.formGroupFull}>
              <label style={styles.label}>Developmental Milestones Achieved</label>
              <input
                type="text"
                name="developmentMilestones"
                value={formData.developmentMilestones}
                onChange={handleChange}
                placeholder="e.g. Walks independently, speaks 2-3 word sentences"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroupFull}>
              <label style={styles.label}>Doctor's Advice & Nutrition Guidance</label>
              <textarea
                name="doctorAdvice"
                value={formData.doctorAdvice}
                onChange={handleChange}
                placeholder="e.g. Provide protein-rich complementary foods, continue breastfeeding"
                rows="2"
                style={styles.textarea}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Next Growth Follow-up Date</label>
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
              <FiSave style={{ marginRight: 6 }} /> Save Growth Visit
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
    color: "#1B5E20",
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
    backgroundColor: "#2E7D32",
    color: "#FFF",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
};

export default ChildVisitModal;
