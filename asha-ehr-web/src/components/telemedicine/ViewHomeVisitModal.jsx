import React from "react";
import { FiX, FiUser, FiCalendar, FiActivity, FiHeart, FiClipboard, FiFileText } from "react-icons/fi";

const ViewHomeVisitModal = ({ show, visit, onClose }) => {
  if (!show || !visit) return null;

  const cm = visit.clinicalMeasurements || {};

  const renderVital = (label, val, unit) => {
    if (val === null || val === undefined || val === "") {
      return (
        <div style={styles.vitalItem}>
          <span style={styles.vitalLabel}>{label}</span>
          <span style={styles.vitalEmpty}>Not recorded</span>
        </div>
      );
    }
    return (
      <div style={styles.vitalItem}>
        <span style={styles.vitalLabel}>{label}</span>
        <span style={styles.vitalValue}>{val} {unit}</span>
      </div>
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Completed":
        return { bg: "#E8F5E9", color: "#2E7D32" };
      case "Overdue":
        return { bg: "#FFEBEE", color: "#C62828" };
      case "Due Today":
        return { bg: "#FFF3E0", color: "#EF6C00" };
      default:
        return { bg: "#E0F2FE", color: "#0284C7" };
    }
  };

  const badge = getStatusBadge(visit.followUpStatus);

  return (
    <div style={styles.backdropOverlay}>
      <div style={styles.modalCard} className="card-responsive">
        {/* Header */}
        <div style={styles.modalHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={styles.modalIconBadge}>
              <FiFileText style={{ fontSize: "20px", color: "#FFFFFF" }} />
            </div>
            <div>
              <h2 style={styles.modalTitle}>Home Visit Record Details</h2>
              <p style={styles.modalSubtitle}>Visit ID: {visit.visitId || visit._id}</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX style={{ fontSize: "20px" }} />
          </button>
        </div>

        <div style={styles.content}>
          {/* Section 1: Patient Details */}
          <div style={styles.cardSection}>
            <h3 style={styles.sectionTitle}><FiUser style={{ color: "#1976D2" }} /> Patient Information</h3>
            <div style={styles.grid2}>
              <div><strong>Patient Name:</strong> {visit.patientName || "N/A"}</div>
              <div><strong>Patient ID:</strong> {visit.patientId || "N/A"}</div>
              <div><strong>ASHA Worker ID:</strong> {visit.workerId || "ASH-1001"}</div>
              <div><strong>Visit Date:</strong> {visit.visitDate || "N/A"}</div>
            </div>
          </div>

          {/* Section 2: Visit Reason & Symptoms */}
          <div style={styles.cardSection}>
            <h3 style={styles.sectionTitle}><FiActivity style={{ color: "#1976D2" }} /> Visit Details & Symptoms</h3>
            <div style={styles.infoRow}>
              <strong>Reason for Visit:</strong>{" "}
              {visit.reasonForVisit === "Other" && visit.customReason
                ? visit.customReason
                : visit.reasonForVisit || "Routine Follow-up"}
            </div>
            <div style={styles.infoRow}>
              <strong>Symptoms Observed:</strong>{" "}
              {visit.symptomsObserved || "None recorded"}
            </div>
          </div>

          {/* Section 3: Clinical Vitals */}
          <div style={styles.cardSection}>
            <h3 style={styles.sectionTitle}><FiHeart style={{ color: "#D32F2F" }} /> Clinical Measurements</h3>
            <div style={styles.vitalsGrid}>
              {renderVital("Temperature", cm.temperature || visit.temperature, "°F")}
              {renderVital("Systolic BP", cm.systolic || visit.systolic, "mmHg")}
              {renderVital("Diastolic BP", cm.diastolic || visit.diastolic, "mmHg")}
              {renderVital("Pulse Rate", cm.pulse || visit.pulse, "bpm")}
              {renderVital("SpO₂", cm.spo2 || visit.spo2, "%")}
              {renderVital("Weight", cm.weight || visit.weight, "kg")}
              {renderVital("Blood Sugar", cm.bloodSugar || visit.bloodSugar, "mg/dL")}
              {renderVital("Hemoglobin", cm.hb || visit.hb, "g/dL")}
            </div>
          </div>

          {/* Section 4: Medication Adherence & Observations */}
          <div style={styles.cardSection}>
            <h3 style={styles.sectionTitle}><FiClipboard style={{ color: "#1976D2" }} /> Medication Adherence & Observations</h3>
            <div style={styles.infoRow}>
              <strong>Medication Adherence:</strong> {visit.medicationAdherence || "Not recorded"}
            </div>
            {visit.medicationAdherenceNotes && (
              <div style={styles.infoRow}>
                <strong>Adherence Notes:</strong> {visit.medicationAdherenceNotes}
              </div>
            )}
            <div style={styles.infoRow}>
              <strong>General Observations:</strong> {visit.generalObservations || "None recorded"}
            </div>
          </div>

          {/* Section 5: Referral & Follow-up */}
          <div style={styles.cardSection}>
            <h3 style={styles.sectionTitle}><FiCalendar style={{ color: "#1976D2" }} /> Referral & Follow-up Plan</h3>
            <div style={styles.grid2}>
              <div><strong>Referral Status:</strong> {visit.referralStatus || "No Referral"}</div>
              <div>
                <strong>Follow-up Status:</strong>{" "}
                <span style={{ ...styles.badge, backgroundColor: badge.bg, color: badge.color }}>
                  {visit.followUpStatus || "Scheduled"}
                </span>
              </div>
              <div><strong>Next Follow-up Date:</strong> {visit.nextFollowUpDate || "Not Scheduled"}</div>
              <div><strong>Created Date:</strong> {visit.createdAt?.substring(0, 10) || visit.visitDate || "N/A"}</div>
            </div>
            {visit.referralNotes && (
              <div style={{ ...styles.infoRow, marginTop: "8px" }}>
                <strong>Referral Notes:</strong> {visit.referralNotes}
              </div>
            )}
            {visit.updatedAt && (
              <div style={{ ...styles.infoRow, marginTop: "4px", fontSize: "11.5px", color: "#64748B" }}>
                Last Updated: {visit.updatedAt.substring(0, 10)}
              </div>
            )}
          </div>
        </div>

        <div style={styles.footer}>
          <button style={styles.closeModalBtn} onClick={onClose}>
            Close Record
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  backdropOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10000,
    padding: "16px",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "700px",
    maxHeight: "85vh",
    overflowY: "auto",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  },
  modalHeader: {
    padding: "18px 24px",
    borderBottom: "1px solid #E2E8F0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  modalIconBadge: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#0F172A",
    margin: 0,
  },
  modalSubtitle: {
    fontSize: "12px",
    color: "#64748B",
    margin: 0,
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#64748B",
    cursor: "pointer",
    padding: "4px",
  },
  content: {
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  cardSection: {
    backgroundColor: "#F8FAFC",
    borderRadius: "10px",
    padding: "14px 18px",
    border: "1px solid #E2E8F0",
  },
  sectionTitle: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#1E293B",
    margin: "0 0 10px 0",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "8px",
    fontSize: "13px",
    color: "#334155",
  },
  infoRow: {
    fontSize: "13px",
    color: "#334155",
    marginBottom: "6px",
  },
  vitalsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "10px",
  },
  vitalItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: "8px",
    padding: "8px 12px",
    border: "1px solid #CBD5E1",
    display: "flex",
    flexDirection: "column",
  },
  vitalLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#64748B",
  },
  vitalValue: {
    fontSize: "13.5px",
    fontWeight: "800",
    color: "#0F172A",
  },
  vitalEmpty: {
    fontSize: "12px",
    color: "#94A3B8",
    fontStyle: "italic",
  },
  badge: {
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: "10px",
    fontSize: "11.5px",
    fontWeight: "700",
  },
  footer: {
    padding: "14px 24px",
    borderTop: "1px solid #E2E8F0",
    display: "flex",
    justifyContent: "flex-end",
    backgroundColor: "#F8FAFC",
  },
  closeModalBtn: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "8px 20px",
    fontSize: "13.5px",
    fontWeight: "700",
    cursor: "pointer",
  },
};

export default ViewHomeVisitModal;
