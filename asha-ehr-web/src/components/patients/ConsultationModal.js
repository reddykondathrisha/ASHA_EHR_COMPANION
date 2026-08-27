import React, { useState, useEffect, useRef } from "react";
import { FiX, FiSave, FiActivity, FiCalendar, FiAlertCircle } from "react-icons/fi";

const ConsultationModal = ({ isOpen, patient = {}, initialConsultation = null, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    chiefComplaint: "",
    symptoms: "",
    diagnosis: "",
    disease: "",
    temperature: "",
    bloodPressure: "",
    pulseRate: "",
    oxygenSaturation: "",
    weight: "",
    height: "",
    medications: "",
    treatment: "",
    doctorAdvice: "",
    followUpDate: "",
    notes: "",
    status: "Routine Visit",
  });

  const [errors, setErrors] = useState({});
  const firstErrorRef = useRef(null);

  useEffect(() => {
    if (initialConsultation) {
      setFormData({
        chiefComplaint: initialConsultation.chiefComplaint || "",
        symptoms: initialConsultation.symptoms || "",
        diagnosis: initialConsultation.diagnosis || "",
        disease: initialConsultation.disease || initialConsultation.diagnosis || "",
        temperature: initialConsultation.temperature || "",
        bloodPressure: initialConsultation.bloodPressure || "",
        pulseRate: initialConsultation.pulseRate || "",
        oxygenSaturation: initialConsultation.oxygenSaturation || "",
        weight: initialConsultation.weight || "",
        height: initialConsultation.height || "",
        medications: initialConsultation.medications || "",
        treatment: initialConsultation.treatment || "",
        doctorAdvice: initialConsultation.doctorAdvice || "",
        followUpDate: initialConsultation.followUpDate || "",
        notes: initialConsultation.notes || "",
        status: initialConsultation.status || "Routine Visit",
      });
    } else {
      setFormData({
        chiefComplaint: "",
        symptoms: "",
        diagnosis: "",
        disease: "",
        temperature: "",
        bloodPressure: "",
        pulseRate: "",
        oxygenSaturation: "",
        weight: "",
        height: "",
        medications: "",
        treatment: "",
        doctorAdvice: "",
        followUpDate: "",
        notes: "",
        status: "Routine Visit",
      });
    }
    setErrors({});
  }, [initialConsultation, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.chiefComplaint.trim() && !formData.symptoms.trim()) {
      newErrors.symptoms = "Chief Complaint or Symptoms are required.";
    }
    if (!formData.disease.trim() && !formData.diagnosis.trim()) {
      newErrors.disease = "Disease / Diagnosis is required.";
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
      patientId: patient.patientId || patient._id,
      workerId: localStorage.getItem("workerId") || "ASH-1001",
      workerName: localStorage.getItem("fullName") || "ASHA Worker",
      ...formData,
      diagnosis: formData.disease || formData.diagnosis,
    });
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <FiActivity style={{ fontSize: "22px", color: "#1976D2" }} />
            <div>
              <h3 style={styles.title}>
                {initialConsultation ? "Edit Consultation" : "New Patient Consultation"}
              </h3>
              <p style={styles.subtitle}>
                Patient: <strong>{patient.fullName || patient.name || patient.patientName || "Patient"}</strong> ({patient.patientId || patient._id})
              </p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.grid}>
            {/* Status / Category */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Visit Category / Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="Routine Visit">Routine Visit (Blue)</option>
                <option value="Follow-up Visit">Follow-up Visit (Orange)</option>
                <option value="High Risk">High Risk (Red)</option>
                <option value="Recovered">Recovered (Green)</option>
              </select>
            </div>

            {/* Disease / Diagnosis */}
            <div
              style={styles.formGroup}
              ref={errors.disease ? firstErrorRef : null}
            >
              <label style={styles.label}>
                Disease / Diagnosis <span style={{ color: "#D32F2F" }}>*</span>
              </label>
              <input
                type="text"
                name="disease"
                value={formData.disease}
                onChange={handleChange}
                placeholder="e.g. Viral Fever, Hypertension, URTI"
                style={{
                  ...styles.input,
                  borderColor: errors.disease ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.disease && (
                <span style={styles.errorText}>
                  <FiAlertCircle style={{ marginRight: 4 }} /> {errors.disease}
                </span>
              )}
            </div>

            {/* Chief Complaint */}
            <div style={styles.formGroupFull}>
              <label style={styles.label}>Chief Complaint / Main Issue</label>
              <input
                type="text"
                name="chiefComplaint"
                value={formData.chiefComplaint}
                onChange={handleChange}
                placeholder="e.g. High fever for 3 days with severe headache"
                style={styles.input}
              />
            </div>

            {/* Symptoms */}
            <div
              style={styles.formGroupFull}
              ref={errors.symptoms && !errors.disease ? firstErrorRef : null}
            >
              <label style={styles.label}>Symptoms Observed</label>
              <input
                type="text"
                name="symptoms"
                value={formData.symptoms}
                onChange={handleChange}
                placeholder="e.g. Fever, Body Ache, Chills, Fatigue"
                style={{
                  ...styles.input,
                  borderColor: errors.symptoms ? "#D32F2F" : "#CFD8DC",
                }}
              />
              {errors.symptoms && (
                <span style={styles.errorText}>
                  <FiAlertCircle style={{ marginRight: 4 }} /> {errors.symptoms}
                </span>
              )}
            </div>

            {/* Vitals Grid */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Temperature (°F / °C)</label>
              <input
                type="text"
                name="temperature"
                value={formData.temperature}
                onChange={handleChange}
                placeholder="e.g. 100.4 °F"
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
                placeholder="e.g. 120/80"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Pulse Rate (bpm)</label>
              <input
                type="text"
                name="pulseRate"
                value={formData.pulseRate}
                onChange={handleChange}
                placeholder="e.g. 78"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Oxygen Saturation (SpO2 %)</label>
              <input
                type="text"
                name="oxygenSaturation"
                value={formData.oxygenSaturation}
                onChange={handleChange}
                placeholder="e.g. 98%"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Weight (kg)</label>
              <input
                type="text"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder="e.g. 62 kg"
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Height (cm)</label>
              <input
                type="text"
                name="height"
                value={formData.height}
                onChange={handleChange}
                placeholder="e.g. 165 cm"
                style={styles.input}
              />
            </div>

            {/* Medications & Treatment */}
            <div style={styles.formGroupFull}>
              <label style={styles.label}>Prescribed Medications</label>
              <textarea
                name="medications"
                value={formData.medications}
                onChange={handleChange}
                placeholder="e.g. Paracetamol 500mg (1-0-1), Cetirizine 10mg at night"
                rows="2"
                style={styles.textarea}
              />
            </div>

            <div style={styles.formGroupFull}>
              <label style={styles.label}>Doctor's Advice & Treatment</label>
              <textarea
                name="doctorAdvice"
                value={formData.doctorAdvice}
                onChange={handleChange}
                placeholder="e.g. Adequate rest, drink plenty of fluids, follow up if fever persists"
                rows="2"
                style={styles.textarea}
              />
            </div>

            {/* Follow-up Date */}
            <div style={styles.formGroup}>
              <label style={styles.label}>
                <FiCalendar style={{ marginRight: 4, color: "#1976D2" }} /> Next Follow-up Date
              </label>
              <input
                type="date"
                name="followUpDate"
                value={formData.followUpDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Clinical Notes</label>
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
              <FiSave style={{ marginRight: 6 }} /> Save Consultation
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
    color: "#0D47A1",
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
    backgroundColor: "#1976D2",
    color: "#FFF",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
};

export default ConsultationModal;
