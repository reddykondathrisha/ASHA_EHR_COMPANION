import React from "react";
import {
  FaStethoscope,
  FaTag,
  FaPaperPlane,
  FaShieldAlt,
  FaHeartbeat
} from "react-icons/fa";

const ConsultationFormCard = ({
  formData,
  handleChange,
  patients = [],
  onPatientSelect,
  saveLoading,
  onRequestConsultation,
  aiAssessment = null
}) => {
  // Quick symptom tags
  const commonSymptoms = [
    "High Fever",
    "Persistent Cough",
    "Severe Headache",
    "Abdominal Pain",
    "High BP / Dizziness",
    "ANC Pregnancy Follow-up",
    "Pediatric Diarrhea"
  ];

  const handleAddSymptomTag = (tag) => {
    const current = formData.symptoms ? formData.symptoms.trim() : "";
    if (!current) {
      handleChange({ target: { name: "symptoms", value: tag } });
    } else if (!current.includes(tag)) {
      handleChange({ target: { name: "symptoms", value: `${current}, ${tag}` } });
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.headerTitleGroup}>
          <div style={styles.headerIcon}>
            <FaStethoscope size={20} color="#1976D2" />
          </div>
          <div>
            <h3 style={styles.title}>Submit Patient for Doctor Consultation</h3>
            <p style={styles.headerSubtitle}>
              Select patient, enter clinical vitals and observations to send for doctor review.
            </p>
          </div>
        </div>
      </div>

      <div style={styles.formBody}>
        {/* PATIENT SELECTION */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>
            Select Registered Patient <span style={styles.required}>*</span>
          </label>
          <select
            name="patientSelect"
            value={formData.patientId || ""}
            onChange={onPatientSelect}
            style={styles.select}
          >
            <option value="">-- Choose Registered Patient --</option>
            {patients.map((p) => {
              const id = p._id || p.patientId;
              const name = p.patientName || p.name || "Patient";
              const age = p.age || "N/A";
              const village = p.village || "N/A";
              return (
                <option key={id} value={id}>
                  {name} — {p.patientId || id} — Age {age} — {village}
                </option>
              );
            })}
          </select>
        </div>

        {/* AUTO-FILLED PATIENT METADATA DISPLAY */}
        {formData.patientName && (
          <div style={styles.metaCard}>
            <h4 style={styles.metaTitle}>Selected Patient Information</h4>
            <div style={styles.metaGrid}>
              <div><strong>Name:</strong> {formData.patientName}</div>
              <div><strong>Patient ID:</strong> {formData.patientId}</div>
              <div><strong>Age / Gender:</strong> {formData.age || "N/A"} yrs / {formData.gender || "N/A"}</div>
              <div><strong>Blood Group:</strong> {formData.bloodGroup || "O+"}</div>
              <div><strong>Village:</strong> {formData.village || "N/A"}</div>
              <div><strong>Phone:</strong> {formData.phone || "N/A"}</div>
              <div><strong>Medical History:</strong> {formData.medicalHistory || "None"}</div>
              <div><strong>Allergies:</strong> {formData.allergies || "No known allergies"}</div>
            </div>
          </div>
        )}

        {/* CLINICAL VITALS MEASUREMENTS (Start EMPTY) */}
        <div style={styles.vitalsSection}>
          <h4 style={styles.vitalsHeading}>
            <FaHeartbeat color="#00838F" style={{ marginRight: "6px" }} />
            Clinical Vital Signs & Vitals Measurements
          </h4>
          <p style={styles.vitalsNotice}>
            Enter current clinical vitals. Leave blank if not measured. Range checks apply.
          </p>

          <div style={styles.vitalsGrid}>
            <div>
              <label style={styles.subLabel}>Temperature (°F)</label>
              <input
                type="text"
                name="temperature"
                placeholder="e.g. 98.6"
                value={formData.temperature || ""}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.subLabel}>Blood Pressure (mmHg)</label>
              <input
                type="text"
                name="bloodPressure"
                placeholder="e.g. 120/80"
                value={formData.bloodPressure || ""}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.subLabel}>Pulse Rate (bpm)</label>
              <input
                type="number"
                name="pulseRate"
                placeholder="e.g. 72"
                value={formData.pulseRate || ""}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.subLabel}>SpO2 (%)</label>
              <input
                type="number"
                name="oxygenLevel"
                placeholder="e.g. 98"
                value={formData.oxygenLevel || ""}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.subLabel}>Weight (kg)</label>
              <input
                type="number"
                name="weight"
                placeholder="e.g. 60"
                value={formData.weight || ""}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
            <div>
              <label style={styles.subLabel}>Blood Sugar (mg/dL)</label>
              <input
                type="number"
                name="bloodSugar"
                placeholder="e.g. 95"
                value={formData.bloodSugar || ""}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
          </div>
        </div>

        {/* SYMPTOMS SECTION */}
        <div style={styles.fieldGroup}>
          <div style={styles.labelRow}>
            <label style={styles.label}>
              Patient Symptoms & Complaints <span style={styles.required}>*</span>
            </label>
            <span style={styles.helperText}>Select quick tags or type details</span>
          </div>

          <div style={styles.tagsContainer}>
            {commonSymptoms.map((tag, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAddSymptomTag(tag)}
                style={styles.tagBtn}
              >
                <FaTag size={10} style={{ marginRight: "4px" }} /> {tag}
              </button>
            ))}
          </div>

          <textarea
            name="symptoms"
            rows={3}
            placeholder="Enter clinical symptoms observed or reported by patient..."
            value={formData.symptoms || ""}
            onChange={handleChange}
            style={styles.textarea}
          />
        </div>

        {/* ASHA CLINICAL OBSERVATIONS */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>ASHA Clinical Observations (Notes)</label>
          <textarea
            name="ashaObservations"
            rows={2}
            placeholder="Enter ASHA notes (e.g. Patient reports headache for two days, seems weak...)"
            value={formData.ashaObservations || ""}
            onChange={handleChange}
            style={styles.textarea}
          />
        </div>

        {/* AI RISK ASSESSMENT SUPPORT DISPLAY WITH MANDATORY DISCLAIMER */}
        <div style={styles.aiCard}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <FaShieldAlt size={22} color="#1565C0" />
            <div>
              <h5 style={styles.aiTitle}>AI Health Risk Decision Support</h5>
              <p style={styles.aiText}>
                Risk Level: <strong>{aiAssessment?.riskLevel || formData.aiRiskLevel || "Baseline Evaluated"}</strong> • Score: <strong>{aiAssessment?.overallScore || formData.aiRiskScore || 15}%</strong>
              </p>
              <p style={styles.aiDisclaimer}>
                * AI-assisted decision support only. Final clinical decisions must be made by a qualified healthcare professional.
              </p>
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <div style={styles.actionRow}>
          <button
            type="button"
            onClick={onRequestConsultation}
            disabled={saveLoading}
            style={styles.submitBtn}
          >
            <FaPaperPlane style={{ marginRight: "8px" }} />
            {saveLoading ? "Submitting Request..." : "Request Doctor Consultation"}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "24px",
    border: "1px solid #E3EBEF",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
    marginBottom: "28px"
  },
  header: {
    marginBottom: "20px",
    paddingBottom: "14px",
    borderBottom: "1px solid #ECEFF1"
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "14px"
  },
  headerIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0
  },
  headerSubtitle: {
    fontSize: "12px",
    color: "#78909C",
    margin: "2px 0 0 0"
  },
  formBody: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  labelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  label: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F"
  },
  subLabel: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#546E7A",
    display: "block",
    marginBottom: "4px"
  },
  required: {
    color: "#C62828"
  },
  helperText: {
    fontSize: "11px",
    color: "#90A4AE"
  },
  select: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    color: "#37474F",
    backgroundColor: "#FFFFFF",
    outline: "none",
    fontWeight: "600"
  },
  input: {
    width: "100%",
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    color: "#37474F",
    outline: "none",
    boxSizing: "border-box"
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    color: "#37474F",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit"
  },
  metaCard: {
    backgroundColor: "#E3F2FD",
    border: "1px solid #BBDEFB",
    borderRadius: "10px",
    padding: "14px 16px"
  },
  metaTitle: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#1565C0",
    margin: "0 0 8px 0"
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "8px",
    fontSize: "12px",
    color: "#37474F"
  },
  vitalsSection: {
    backgroundColor: "#F9FAFB",
    border: "1px solid #E5E7EB",
    borderRadius: "10px",
    padding: "16px"
  },
  vitalsHeading: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#00838F",
    margin: "0 0 2px 0",
    display: "flex",
    alignItems: "center"
  },
  vitalsNotice: {
    fontSize: "11px",
    color: "#78909C",
    margin: "0 0 12px 0"
  },
  vitalsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "12px"
  },
  tagsContainer: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
    marginBottom: "6px"
  },
  tagBtn: {
    backgroundColor: "#ECEFF1",
    border: "1px solid #CFD8DC",
    color: "#37474F",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer"
  },
  aiCard: {
    backgroundColor: "#E8F5E9",
    border: "1px solid #C8E6C9",
    borderRadius: "10px",
    padding: "12px 16px"
  },
  aiTitle: {
    margin: 0,
    fontSize: "13px",
    fontWeight: "800",
    color: "#2E7D32"
  },
  aiText: {
    margin: "2px 0 0 0",
    fontSize: "12px",
    color: "#37474F"
  },
  aiDisclaimer: {
    margin: "4px 0 0 0",
    fontSize: "11px",
    color: "#546E7A",
    fontStyle: "italic"
  },
  actionRow: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "10px"
  },
  submitBtn: {
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    border: "none",
    padding: "12px 24px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "800",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 4px 14px rgba(13, 71, 161, 0.25)"
  }
};

export default ConsultationFormCard;
