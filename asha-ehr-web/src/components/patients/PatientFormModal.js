import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { getAssignedVillages } from "../../utils/villageUtils";
import { FiX, FiUserPlus, FiEdit, FiCheckCircle } from "react-icons/fi";

const PatientFormModal = ({
  isOpen,
  patientToEdit = null, // If provided, mode is EDIT, else ADD
  existingPatients = [],
  onClose,
  onSuccess,
}) => {
  const isEditMode = Boolean(patientToEdit);

  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [village, setVillage] = useState("");
  const [phone, setPhone] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [vaccineName, setVaccineName] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [vaccinationStatus, setVaccinationStatus] = useState("Pending");

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (patientToEdit) {
      setPatientName(patientToEdit.patientName || patientToEdit.name || "");
      setAge(patientToEdit.age || "");
      setGender(patientToEdit.gender || "Female");
      setVillage(patientToEdit.village || "");
      setPhone(patientToEdit.phone || patientToEdit.contact || "");
      setSymptoms(patientToEdit.symptoms || "");
      setVaccineName(patientToEdit.vaccineName || "");
      setDueDate(patientToEdit.dueDate || "");
      setVaccinationStatus(patientToEdit.vaccinationStatus || "Pending");
      const assigned = getAssignedVillages();
      const role = localStorage.getItem("role") || "worker";
      setPatientName("");
      setAge("");
      setGender("Female");
      setVillage(role !== "admin" && assigned.length > 0 ? assigned[0] : "");
      setPhone("");
      setSymptoms("");
      setVaccineName("");
      setDueDate("");
      setVaccinationStatus("Pending");
    }
    setErrors({});
  }, [patientToEdit, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    if (!patientName.trim()) errs.patientName = "Patient Name is required";
    if (!age || Number(age) <= 0 || Number(age) > 120) errs.age = "Valid Age (1-120) is required";
    if (!gender) errs.gender = "Gender selection is required";
    if (!village.trim()) errs.village = "Village name is required";
    if (phone && !/^\d{10}$/.test(phone.trim())) errs.phone = "Phone number must be 10 digits";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const checkDuplicate = () => {
    if (isEditMode) return false;
    const nameLower = patientName.trim().toLowerCase();
    const villageLower = village.trim().toLowerCase();

    return existingPatients.some((p) => {
      const pName = (p.patientName || p.name || "").toLowerCase();
      const pVillage = (p.village || "").toLowerCase();
      return pName === nameLower && pVillage === villageLower;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (checkDuplicate()) {
      setErrors((prev) => ({
        ...prev,
        patientName: "A patient with this name and village already exists in the system.",
      }));
      return;
    }

    const workerId = localStorage.getItem("workerId") || "ASH-1001";
    const payload = {
      workerId,
      patientName: patientName.trim(),
      age: Number(age),
      gender,
      village: village.trim(),
      phone: phone.trim(),
      symptoms: symptoms.trim(),
      vaccineName: vaccineName.trim(),
      dueDate,
      vaccinationStatus,
      updatedAt: new Date().toISOString(),
    };

    setIsSubmitting(true);

    try {
      if (!navigator.onLine) {
        // Save to offline storage
        const pending = JSON.parse(localStorage.getItem("pendingPatients")) || [];
        pending.push({ ...payload, createdAt: new Date().toISOString() });
        localStorage.setItem("pendingPatients", JSON.stringify(pending));
        onSuccess("Device is offline. Patient record saved to local cache for auto-sync.");
        onClose();
        return;
      }

      if (isEditMode) {
        await axios.put(`${API_BASE_URL}/update_patient/${patientToEdit._id}`, payload);
        onSuccess("Patient record updated successfully!");
      } else {
        payload.createdAt = new Date().toISOString();
        await axios.post(`${API_BASE_URL}/add_patient`, payload);
        onSuccess("New patient registered successfully!");
      }

      onClose();
    } catch (err) {
      console.error("Save Patient error:", err);
      setErrors((prev) => ({ ...prev, server: "Failed to connect to server. Please try again." }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modalCard} className="mobile-full-modal">
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleGroup}>
            {isEditMode ? <FiEdit style={styles.headerIcon} /> : <FiUserPlus style={styles.headerIcon} />}
            <h2 style={styles.title}>{isEditMode ? "Edit Patient Record" : "Add New Patient Registration"}</h2>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={styles.formBody}>
          {errors.server && <div style={styles.serverError}>{errors.server}</div>}

          <div style={styles.formGrid}>
            {/* Patient Name */}
            <div style={styles.inputGroupFull}>
              <label style={styles.label}>
                Patient Full Name <span style={styles.req}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Anitha Devi"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                style={{ ...styles.input, ...(errors.patientName ? styles.inputErr : {}) }}
              />
              {errors.patientName && <span style={styles.errText}>{errors.patientName}</span>}
            </div>

            {/* Age */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Age (years) <span style={styles.req}>*</span>
              </label>
              <input
                type="number"
                placeholder="e.g. 28"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                style={{ ...styles.input, ...(errors.age ? styles.inputErr : {}) }}
              />
              {errors.age && <span style={styles.errText}>{errors.age}</span>}
            </div>

            {/* Gender */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Gender <span style={styles.req}>*</span>
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                style={styles.select}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Village */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Village / Habitation <span style={styles.req}>*</span>
              </label>
              {(() => {
                const role = localStorage.getItem("role") || "worker";
                const assigned = getAssignedVillages();
                if (role === "admin") {
                  return (
                    <input
                      type="text"
                      placeholder="e.g. Sakibanda"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      style={{ ...styles.input, ...(errors.village ? styles.inputErr : {}) }}
                    />
                  );
                } else if (assigned.length === 1) {
                  return (
                    <input
                      type="text"
                      value={village || assigned[0]}
                      readOnly
                      style={{
                        ...styles.input,
                        backgroundColor: "#ECEFF1",
                        color: "#37474F",
                        cursor: "not-allowed",
                        fontWeight: "700",
                      }}
                    />
                  );
                } else {
                  return (
                    <select
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      style={{ ...styles.input, ...(errors.village ? styles.inputErr : {}), cursor: "pointer" }}
                    >
                      <option value="">-- Select Village --</option>
                      {assigned.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  );
                }
              })()}
              {errors.village && <span style={styles.errText}>{errors.village}</span>}
            </div>

            {/* Phone Number */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Phone Number (10 digits)</label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{ ...styles.input, ...(errors.phone ? styles.inputErr : {}) }}
              />
              {errors.phone && <span style={styles.errText}>{errors.phone}</span>}
            </div>

            {/* Symptoms */}
            <div style={styles.inputGroupFull}>
              <label style={styles.label}>Symptoms / Clinical Observations</label>
              <input
                type="text"
                placeholder="e.g. Fever, Fatigue, Cough for 3 days"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* Vaccine Name */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Vaccine Name (if applicable)</label>
              <input
                type="text"
                placeholder="e.g. Tetanus Toxoid / Covaxin"
                value={vaccineName}
                onChange={(e) => setVaccineName(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* Due Date */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Vaccine / ANC Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* Vaccination Status */}
            <div style={styles.inputGroupFull}>
              <label style={styles.label}>Vaccination Status</label>
              <select
                value={vaccinationStatus}
                onChange={(e) => setVaccinationStatus(e.target.value)}
                style={styles.select}
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Footer Actions */}
          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn} disabled={isSubmitting}>
              <FiCheckCircle style={{ marginRight: 6 }} />
              {isSubmitting ? "Saving..." : isEditMode ? "Update Patient" : "Save Patient"}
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
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 99999,
    padding: "20px",
  },
  modalCard: {
    background: "#FFFFFF",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "600px",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
    overflow: "hidden",
  },
  header: {
    padding: "18px 24px",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  headerIcon: {
    fontSize: "22px",
  },
  title: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#FFFFFF",
    fontSize: "22px",
    cursor: "pointer",
  },
  formBody: {
    padding: "24px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  serverError: {
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "16px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  inputGroupFull: {
    gridColumn: "1 / -1",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#334155",
  },
  req: {
    color: "#D32F2F",
  },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    fontSize: "14px",
    outline: "none",
    backgroundColor: "#FAFAFA",
  },
  inputErr: {
    borderColor: "#D32F2F",
    backgroundColor: "#FFF5F5",
  },
  select: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    outline: "none",
    cursor: "pointer",
  },
  errText: {
    fontSize: "11px",
    color: "#D32F2F",
    fontWeight: "600",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "14px",
    borderTop: "1px solid #E2E8F0",
  },
  cancelBtn: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    backgroundColor: "#FFFFFF",
    color: "#475569",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
  submitBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.3)",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default PatientFormModal;
