import React from "react";
import { FaUser, FaBuilding, FaIdCard, FaTimesCircle, FaVenusMars, FaBirthdayCake } from "react-icons/fa";

const PatientInfoCard = ({ patients, selectedPatientId, onPatientSelect, formData }) => {
  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.headerTitleGroup}>
          <div style={styles.headerIcon}>
            <FaUser size={18} color="#1976D2" />
          </div>
          <h3 style={styles.title}>Patient Information</h3>
        </div>
        {selectedPatientId && (
          <button
            onClick={() => onPatientSelect({ target: { value: "" } })}
            style={styles.clearBtn}
            title="Clear patient selection"
          >
            <FaTimesCircle style={{ marginRight: "4px" }} /> Clear
          </button>
        )}
      </div>

      <div style={styles.body}>
        {/* Patient Selection Dropdown */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>
            Select Patient <span style={styles.required}>*</span>
          </label>
          <select
            value={selectedPatientId}
            onChange={onPatientSelect}
            style={styles.select}
          >
            <option value="">-- Choose Registered Patient --</option>
            {patients.map((p) => (
              <option key={p._id} value={p._id}>
                {p.patientName} {p.age ? `(${p.age} yrs)` : ""} - {p.village || "Unknown Village"}
              </option>
            ))}
          </select>
        </div>

        {/* Selected Patient Details Grid */}
        <div style={styles.detailsContainer}>
          <div style={styles.detailRow}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>
                <FaUser size={12} color="#1976D2" style={{ marginRight: "6px" }} /> Patient Name
              </span>
              <span style={styles.detailValue}>
                {formData.patientName || <span style={styles.placeholder}>Select a patient...</span>}
              </span>
            </div>

            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>
                <FaBirthdayCake size={12} color="#1976D2" style={{ marginRight: "6px" }} /> Age
              </span>
              <span style={styles.detailValue}>
                {formData.age ? `${formData.age} Years` : <span style={styles.placeholder}>--</span>}
              </span>
            </div>
          </div>

          <div style={styles.detailRow}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>
                <FaVenusMars size={12} color="#1976D2" style={{ marginRight: "6px" }} /> Gender
              </span>
              <span style={styles.detailValue}>
                {formData.gender ? (
                  <span style={styles.genderBadge}>{formData.gender}</span>
                ) : (
                  <span style={styles.placeholder}>--</span>
                )}
              </span>
            </div>

            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>
                <FaBuilding size={12} color="#1976D2" style={{ marginRight: "6px" }} /> Blood Group
              </span>
              <span style={styles.detailValue}>
                {formData.bloodGroup ? (
                  <span style={styles.bloodBadge}>{formData.bloodGroup}</span>
                ) : (
                  <span style={styles.placeholder}>--</span>
                )}
              </span>
            </div>
          </div>

          <div style={styles.detailRow}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>
                <FaBuilding size={12} color="#1976D2" style={{ marginRight: "6px" }} /> Village / Location
              </span>
              <span style={styles.detailValue}>
                {formData.village || <span style={styles.placeholder}>--</span>}
              </span>
            </div>

            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>
                <FaUser size={12} color="#1976D2" style={{ marginRight: "6px" }} /> Phone
              </span>
              <span style={styles.detailValue}>
                {formData.phone || <span style={styles.placeholder}>--</span>}
              </span>
            </div>
          </div>

          <div style={styles.historyRow}>
            <div style={styles.historyItem}>
              <span style={styles.detailLabel}>Medical History</span>
              <span style={styles.historyText}>{formData.medicalHistory || "No known history"}</span>
            </div>
            <div style={styles.historyItem}>
              <span style={styles.detailLabel}>Allergies</span>
              <span style={styles.allergyText}>{formData.allergies || "No known allergies"}</span>
            </div>
          </div>

          {formData.patientId && (
            <div style={styles.idRow}>
              <FaIdCard color="#0D47A1" size={14} style={{ marginRight: "6px" }} />
              <span style={styles.idText}>
                EHR Record ID: <strong style={{ color: "#0D47A1" }}>{formData.patientId}</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "24px",
    border: "1px solid #E3EBEF",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
    marginBottom: "24px"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "1px solid #F0F4F8"
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  headerIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    fontSize: "17px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0
  },
  clearBtn: {
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    border: "none",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    transition: "all 0.2s"
  },
  body: {
    display: "flex",
    flexDirection: "column",
    gap: "18px"
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#37474F"
  },
  required: {
    color: "#D32F2F"
  },
  select: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1.5px solid #CFD8DC",
    fontSize: "14px",
    color: "#263238",
    backgroundColor: "#FAFCFE",
    cursor: "pointer",
    outline: "none",
    boxSizing: "border-box"
  },
  detailsContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: "12px",
    padding: "16px",
    border: "1px solid #E2E8F0",
    display: "flex",
    flexDirection: "column",
    gap: "14px"
  },
  detailRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px"
  },
  detailItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  detailLabel: {
    fontSize: "11.5px",
    fontWeight: "600",
    color: "#78909C",
    textTransform: "uppercase",
    display: "flex",
    alignItems: "center"
  },
  detailValue: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1E293B"
  },
  placeholder: {
    color: "#94A3B8",
    fontWeight: "400",
    fontStyle: "italic"
  },
  genderBadge: {
    backgroundColor: "#E0F2FE",
    color: "#0369A1",
    padding: "2px 8px",
    borderRadius: "6px",
    fontSize: "12.5px",
    fontWeight: "600"
  },
  bloodBadge: {
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    padding: "2px 8px",
    borderRadius: "6px",
    fontSize: "12.5px",
    fontWeight: "700"
  },
  historyRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    paddingTop: "8px",
    borderTop: "1px dashed #E2E8F0"
  },
  historyItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  historyText: {
    fontSize: "12.5px",
    fontWeight: "600",
    color: "#334155"
  },
  allergyText: {
    fontSize: "12.5px",
    fontWeight: "700",
    color: "#DC2626"
  },
  idRow: {
    display: "flex",
    alignItems: "center",
    paddingTop: "10px",
    borderTop: "1px stroke #E2E8F0",
    fontSize: "12px",
    color: "#475569"
  },
  idText: {
    fontFamily: "monospace"
  }
};

export default PatientInfoCard;
