import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { FiX, FiHeart, FiEdit, FiCheckCircle } from "react-icons/fi";
import { handleFormSave } from "../../utils/offlineEngine";

const MaternalFormModal = ({
  isOpen,
  recordToEdit = null, // If provided -> EDIT mode, else ADD mode
  onClose,
  onSuccess,
  onSave,
}) => {
  const isEditMode = Boolean(recordToEdit);

  const [motherName, setMotherName] = useState("");
  const [age, setAge] = useState("");
  const [village, setVillage] = useState("");
  const [mobile, setMobile] = useState("");
  const [pregnancyMonth, setPregnancyMonth] = useState("5");
  const [lmp, setLmp] = useState("");
  const [edd, setEdd] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [weight, setWeight] = useState("");
  const [bloodPressure, setBloodPressure] = useState("120/80");
  const [hemoglobin, setHemoglobin] = useState("11.5");
  const [ancVisits, setAncVisits] = useState("1");
  const [ironTablets, setIronTablets] = useState("Yes");
  const [highRisk, setHighRisk] = useState("No");
  const [remarks, setRemarks] = useState("");

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (recordToEdit) {
      setMotherName(recordToEdit.motherName || recordToEdit.name || "");
      setAge(recordToEdit.age || "");
      setVillage(recordToEdit.village || "");
      setMobile(recordToEdit.mobile || recordToEdit.phone || "");
      setPregnancyMonth(recordToEdit.pregnancyMonth || "5");
      setLmp(recordToEdit.lmp || "");
      setEdd(recordToEdit.edd || "");
      setBloodGroup(recordToEdit.bloodGroup || "O+");
      setWeight(recordToEdit.weight || "");
      setBloodPressure(recordToEdit.bloodPressure || "120/80");
      setHemoglobin(recordToEdit.hemoglobin || "11.5");
      setAncVisits(recordToEdit.ancVisits || "1");
      setIronTablets(recordToEdit.ironTablets ? "Yes" : "No");
      setHighRisk(recordToEdit.highRisk ? "Yes" : "No");
      setRemarks(recordToEdit.remarks || "");
    } else {
      setMotherName("");
      setAge("");
      setVillage("");
      setMobile("");
      setPregnancyMonth("5");
      setLmp("");
      setEdd("");
      setBloodGroup("O+");
      setWeight("");
      setBloodPressure("120/80");
      setHemoglobin("11.5");
      setAncVisits("1");
      setIronTablets("Yes");
      setHighRisk("No");
      setRemarks("");
    }
    setErrors({});
  }, [recordToEdit, isOpen]);

  // Auto-calculate EDD from LMP (LMP + 280 days)
  const handleLmpChange = (val) => {
    setLmp(val);
    if (val) {
      const lmpDate = new Date(val);
      if (!isNaN(lmpDate.getTime())) {
        const eddDate = new Date(lmpDate.getTime() + 280 * 24 * 60 * 60 * 1000);
        setEdd(eddDate.toISOString().split("T")[0]);
      }
    }
  };

  // Auto-evaluate High Risk suggestion
  const handleHbBpChange = (newHb, newBp) => {
    let suggestHighRisk = false;
    if (newHb && Number(newHb) < 11.0) suggestHighRisk = true;
    if (newBp) {
      const parts = newBp.split("/");
      const sys = parseInt(parts[0], 10);
      const dia = parseInt(parts[1], 10);
      if ((sys && sys >= 140) || (dia && dia >= 90)) suggestHighRisk = true;
    }
    if (suggestHighRisk) {
      setHighRisk("Yes");
    }
  };

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    if (!motherName.trim()) errs.motherName = "Mother Name is required";
    if (!age || Number(age) < 14 || Number(age) > 55) errs.age = "Valid Age (14-55) is required";
    if (!village.trim()) errs.village = "Village name is required";
    if (!mobile.trim() || !/^\d{10}$/.test(mobile.trim())) errs.mobile = "Valid 10-digit mobile number is required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const workerId = localStorage.getItem("workerId") || "ASH-1001";
    const payload = {
      workerId,
      motherName: motherName.trim(),
      age: Number(age),
      village: village.trim(),
      mobile: mobile.trim(),
      pregnancyMonth: Number(pregnancyMonth),
      lmp,
      edd,
      bloodGroup,
      weight: Number(weight) || 0,
      bloodPressure: bloodPressure.trim(),
      hemoglobin: Number(hemoglobin) || 0,
      ancVisits: Number(ancVisits) || 0,
      ironTablets: ironTablets === "Yes",
      highRisk: highRisk === "Yes",
      remarks: remarks.trim(),
      updatedAt: new Date().toISOString(),
    };

    setIsSubmitting(true);

    try {
      if (isEditMode) {
        await axios.put(`${API_BASE_URL}/update-maternal/${recordToEdit._id}`, payload);
        if (onSuccess) onSuccess("Maternal health record updated successfully!");
      } else {
        payload.createdAt = new Date().toISOString();
        const token = localStorage.getItem("token");
        const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const result = await handleFormSave({
          category: "maternal_health",
          onlineEndpoint: `${API_BASE_URL}/add-maternal`,
          payload,
          title: "Maternal Health Registration",
          patientName: motherName.trim(),
          authHeaders: authConfig,
        });

        if (result.isOffline) {
          if (onSuccess) onSuccess("Saved Offline. Record queued in IndexedDB.");
        } else {
          if (onSuccess) onSuccess("Maternal record added successfully.");
        }
      }

      onClose();
    } catch (err) {
      console.error("Save Maternal Record error:", err);
      setErrors((prev) => ({ ...prev, server: "Failed to save maternal record. Please try again." }));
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
            {isEditMode ? <FiEdit style={styles.headerIcon} /> : <FiHeart style={styles.headerIcon} />}
            <h2 style={styles.title}>{isEditMode ? "Edit Maternal Record" : "Register Pregnant Woman"}</h2>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={styles.formBody}>
          {errors.server && <div style={styles.serverError}>{errors.server}</div>}

          <div style={styles.formGrid}>
            {/* Mother Name */}
            <div style={styles.inputGroupFull}>
              <label style={styles.label}>
                Mother Full Name <span style={styles.req}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Sunita Devi"
                value={motherName}
                onChange={(e) => setMotherName(e.target.value)}
                style={{ ...styles.input, ...(errors.motherName ? styles.inputErr : {}) }}
              />
              {errors.motherName && <span style={styles.errText}>{errors.motherName}</span>}
            </div>

            {/* Age */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Age (years) <span style={styles.req}>*</span>
              </label>
              <input
                type="number"
                placeholder="e.g. 24"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                style={{ ...styles.input, ...(errors.age ? styles.inputErr : {}) }}
              />
              {errors.age && <span style={styles.errText}>{errors.age}</span>}
            </div>

            {/* Mobile Number */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Mobile Number (10 digits) <span style={styles.req}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                style={{ ...styles.input, ...(errors.mobile ? styles.inputErr : {}) }}
              />
              {errors.mobile && <span style={styles.errText}>{errors.mobile}</span>}
            </div>

            {/* Village */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                Village / Habitation <span style={styles.req}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Rampur"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                style={{ ...styles.input, ...(errors.village ? styles.inputErr : {}) }}
              />
              {errors.village && <span style={styles.errText}>{errors.village}</span>}
            </div>

            {/* Pregnancy Month */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Pregnancy Month (1-9)</label>
              <select
                value={pregnancyMonth}
                onChange={(e) => setPregnancyMonth(e.target.value)}
                style={styles.select}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                  <option key={m} value={m}>
                    Month {m} (~Week {m * 4})
                  </option>
                ))}
              </select>
            </div>

            {/* LMP Date */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Last Menstrual Period (LMP)</label>
              <input
                type="date"
                value={lmp}
                onChange={(e) => handleLmpChange(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* EDD Date (Auto-calculated) */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Expected Delivery Date (EDD)</label>
              <input
                type="date"
                value={edd}
                onChange={(e) => setEdd(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* Blood Group */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                style={styles.select}
              >
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            {/* Weight */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Weight (kg)</label>
              <input
                type="number"
                placeholder="e.g. 54"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* Blood Pressure */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Blood Pressure (e.g. 120/80)</label>
              <input
                type="text"
                placeholder="120/80"
                value={bloodPressure}
                onChange={(e) => {
                  setBloodPressure(e.target.value);
                  handleHbBpChange(hemoglobin, e.target.value);
                }}
                style={styles.input}
              />
            </div>

            {/* Hemoglobin */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Hemoglobin (g/dL)</label>
              <input
                type="number"
                step="0.1"
                placeholder="11.5"
                value={hemoglobin}
                onChange={(e) => {
                  setHemoglobin(e.target.value);
                  handleHbBpChange(e.target.value, bloodPressure);
                }}
                style={styles.input}
              />
            </div>

            {/* ANC Visits Completed */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>ANC Visits Completed</label>
              <select
                value={ancVisits}
                onChange={(e) => setAncVisits(e.target.value)}
                style={styles.select}
              >
                <option value="0">0 Visits</option>
                <option value="1">1 Visit Completed</option>
                <option value="2">2 Visits Completed</option>
                <option value="3">3 Visits Completed</option>
                <option value="4">4 Visits Completed (Full)</option>
              </select>
            </div>

            {/* Iron Tablets */}
            <div style={styles.inputGroup}>
              <label style={styles.label}>Iron (IFA) Tablets Issued</label>
              <select
                value={ironTablets}
                onChange={(e) => setIronTablets(e.target.value)}
                style={styles.select}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>

            {/* High Risk Flag */}
            <div style={styles.inputGroupFull}>
              <label style={styles.label}>High Risk Pregnancy Flag</label>
              <select
                value={highRisk}
                onChange={(e) => setHighRisk(e.target.value)}
                style={{
                  ...styles.select,
                  backgroundColor: highRisk === "Yes" ? "#FFEBEE" : "#E8F5E9",
                  color: highRisk === "Yes" ? "#D32F2F" : "#2E7D32",
                  fontWeight: "700",
                }}
              >
                <option value="No">No - Normal Pregnancy</option>
                <option value="Yes">Yes - High Risk Pregnancy</option>
              </select>
            </div>

            {/* Remarks */}
            <div style={styles.inputGroupFull}>
              <label style={styles.label}>Clinical Remarks / ASHA Notes</label>
              <textarea
                rows={3}
                placeholder="e.g. Advised rest, IFA 100 tablets issued, next ANC due on 15th."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                style={styles.textarea}
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn} disabled={isSubmitting}>
              <FiCheckCircle style={{ marginRight: 6 }} />
              {isSubmitting ? "Saving..." : isEditMode ? "Update Record" : "Save Record"}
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
    maxWidth: "660px",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
    overflow: "hidden",
  },
  header: {
    padding: "18px 24px",
    backgroundColor: "#C2185B",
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
  textarea: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    fontSize: "14px",
    outline: "none",
    backgroundColor: "#FAFAFA",
    resize: "vertical",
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
    backgroundColor: "#C2185B",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(194, 24, 91, 0.3)",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default MaternalFormModal;
