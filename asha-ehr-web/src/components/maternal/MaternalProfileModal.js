import React from "react";
import {
  FiX,
  FiHeart,
  FiActivity,
  FiCalendar,
  FiAlertCircle,
  FiEdit,
  FiFileText,
  FiCheckCircle,
  FiClock,
} from "react-icons/fi";
import { generatePatientPDF } from "../../utils/pdfGenerator";

const MaternalProfileModal = ({ mother, onClose, onEdit }) => {
  if (!mother) return null;

  const formattedId = mother._id ? `#MTH-${mother._id.slice(-6).toUpperCase()}` : "#MTH-EHR";

  // Calculate Pregnancy Progress / Gestational Week
  const estMonth = Number(mother.pregnancyMonth) || 5;
  const currentWeek = Math.min(40, Math.max(1, estMonth * 4.3));
  const progressPercent = Math.round((currentWeek / 40) * 100);

  // Evaluate High Risk Alerts
  const alerts = [];
  if (mother.highRisk) {
    alerts.push({ title: "High Risk Pregnancy Flagged", desc: "Flagged by ASHA worker / Obstetrician for clinical monitoring." });
  }
  if (mother.bloodPressure) {
    const parts = mother.bloodPressure.split("/");
    const sys = parseInt(parts[0], 10);
    const dia = parseInt(parts[1], 10);
    if ((sys && sys >= 140) || (dia && dia >= 90)) {
      alerts.push({ title: "Hypertension / High BP", desc: `Blood Pressure ${mother.bloodPressure} mmHg exceeds safety threshold.` });
    }
  }
  if (mother.hemoglobin && Number(mother.hemoglobin) < 11) {
    alerts.push({ title: "Maternal Anemia", desc: `Hemoglobin level (${mother.hemoglobin} g/dL) is below 11.0 g/dL. IFA supplementation required.` });
  }
  if (mother.age && (Number(mother.age) < 18 || Number(mother.age) > 35)) {
    alerts.push({ title: "Maternal Age Factor", desc: `Mother's age (${mother.age} years) carries heightened pregnancy risk.` });
  }

  // ANC Timeline Status
  const completedAncCount = Number(mother.ancVisits) || 1;
  const ancStages = [
    { title: "ANC 1", week: "Within 12 Weeks", desc: "First ANC registration, Hb & Blood Group test, TT1 dose." },
    { title: "ANC 2", week: "14 - 26 Weeks", desc: "Abdominal examination, BP check, Weight monitoring, TT2/Booster." },
    { title: "ANC 3", week: "28 - 34 Weeks", desc: "Growth tracking, Hb repeat test, IFA tablets distribution." },
    { title: "ANC 4", week: "36 - 40 Weeks", desc: "Institutional delivery planning, birth preparedness, referral check." },
  ];

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modalCard}>
        {/* Modal Header */}
        <div style={styles.modalHeader}>
          <div style={styles.headerTitleGroup}>
            <div style={styles.avatarCircle}>
              {mother.motherName ? mother.motherName[0].toUpperCase() : "M"}
            </div>
            <div>
              <h2 style={styles.motherName}>{mother.motherName || mother.name}</h2>
              <span style={styles.idBadge}>{formattedId}</span>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {/* Modal Body */}
        <div style={styles.modalBody}>
          {/* Section 1: Visual 40-Week Pregnancy Progress Bar */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>
              <FiCalendar style={{ marginRight: 6, color: "#C2185B" }} /> Gestational Progress (~Week {Math.round(currentWeek)} of 40)
            </div>
            <div style={styles.progressContainer}>
              <div style={styles.progressLabels}>
                <span style={{ color: currentWeek <= 12 ? "#C2185B" : "#64748B", fontWeight: "700" }}>1st Trimester (W1-12)</span>
                <span style={{ color: currentWeek > 12 && currentWeek <= 27 ? "#C2185B" : "#64748B", fontWeight: "700" }}>2nd Trimester (W13-27)</span>
                <span style={{ color: currentWeek > 27 ? "#C2185B" : "#64748B", fontWeight: "700" }}>3rd Trimester (W28-40)</span>
              </div>
              <div style={styles.progressTrack}>
                <div style={{ ...styles.progressBar, width: `${progressPercent}%` }} />
              </div>
              <div style={styles.eddRow}>
                <span>LMP: <strong>{mother.lmp || "Not Recorded"}</strong></span>
                <span style={{ color: "#C2185B", fontWeight: "700" }}>EDD: {mother.edd || "Pending"}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Automated High Risk Alerts */}
          {alerts.length > 0 && (
            <div style={styles.alertCard}>
              <div style={styles.alertCardHeader}>
                <FiAlertCircle style={{ fontSize: "20px", marginRight: 8, color: "#D32F2F" }} />
                <span style={{ fontWeight: "700", color: "#C62828", fontSize: "14px" }}>
                  Clinical Risk Alerts ({alerts.length})
                </span>
              </div>
              {alerts.map((alt, idx) => (
                <div key={idx} style={styles.alertItem}>
                  <strong>{alt.title}:</strong> {alt.desc}
                </div>
              ))}
            </div>
          )}

          {/* Section 3: Personal & Clinical Details */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>
              <FiActivity style={{ marginRight: 6, color: "#1976D2" }} /> Personal & Clinical Measurements
            </div>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Age:</span>
                <span style={styles.infoVal}>{mother.age ? `${mother.age} Years` : "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Village:</span>
                <span style={styles.infoVal}>{mother.village || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Mobile Number:</span>
                <span style={styles.infoVal}>{mother.mobile || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Blood Group:</span>
                <span style={styles.bloodVal}>{mother.bloodGroup || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Hemoglobin (Hb):</span>
                <span style={styles.infoVal}>{mother.hemoglobin ? `${mother.hemoglobin} g/dL` : "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Blood Pressure (BP):</span>
                <span style={styles.infoVal}>{mother.bloodPressure || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Weight:</span>
                <span style={styles.infoVal}>{mother.weight ? `${mother.weight} kg` : "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Iron (IFA) Tablets:</span>
                <span style={styles.infoVal}>{mother.ironTablets ? "✅ Issued" : "❌ Not Issued"}</span>
              </div>
            </div>
          </div>

          {/* Section 4: Interactive ANC Tracking Timeline */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>
              <FiHeart style={{ marginRight: 6, color: "#C2185B" }} /> Antenatal Care (ANC) Tracking Timeline
            </div>
            <div style={styles.timelineWrapper}>
              {ancStages.map((stage, sIdx) => {
                const isCompleted = sIdx + 1 <= completedAncCount;
                return (
                  <div key={sIdx} style={styles.timelineStep}>
                    <div
                      style={{
                        ...styles.timelineBadge,
                        backgroundColor: isCompleted ? "#2E7D32" : "#E2E8F0",
                        color: isCompleted ? "#FFF" : "#64748B",
                      }}
                    >
                      {isCompleted ? <FiCheckCircle /> : sIdx + 1}
                    </div>
                    <div style={styles.timelineContent}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={styles.stageTitle}>{stage.title}</span>
                        <span style={styles.stageWeek}>{stage.week}</span>
                      </div>
                      <p style={styles.stageDesc}>{stage.desc}</p>
                      <span
                        style={{
                          ...styles.statusChip,
                          backgroundColor: isCompleted ? "#E8F5E9" : "#FFF3E0",
                          color: isCompleted ? "#2E7D32" : "#EF6C00",
                        }}
                      >
                        {isCompleted ? "✅ Completed" : "⏰ Pending Visit"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 5: Doctor & ASHA Remarks */}
          {mother.remarks && (
            <div style={styles.sectionCard}>
              <div style={styles.sectionTitle}>
                <FiClock style={{ marginRight: 6, color: "#1976D2" }} /> Clinical Remarks & Notes
              </div>
              <p style={{ margin: 0, fontSize: "13px", color: "#334155", lineHeight: "1.6" }}>
                {mother.remarks}
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div style={styles.modalFooter}>
          <button
            style={styles.pdfBtn}
            onClick={() =>
              generatePatientPDF({
                patientName: mother.motherName,
                age: mother.age,
                gender: "Female (Maternal Record)",
                village: mother.village,
                symptoms: `Pregnancy Month: ${mother.pregnancyMonth}, EDD: ${mother.edd}`,
                riskLevel: mother.highRisk ? "High" : "Low",
                vaccinationStatus: mother.ironTablets ? "IFA Issued" : "Pending",
                vaccineName: "TT Vaccination",
                dueDate: mother.edd,
              })
            }
          >
            <FiFileText style={{ marginRight: 6 }} /> Download PDF Report
          </button>

          <button
            style={styles.editBtn}
            onClick={() => {
              onClose();
              onEdit(mother);
            }}
          >
            <FiEdit style={{ marginRight: 6 }} /> Edit Record
          </button>

          <button style={styles.closeFooterBtn} onClick={onClose}>
            Close Profile
          </button>
        </div>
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
    zIndex: 9999,
    padding: "20px",
  },
  modalCard: {
    background: "#FFFFFF",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "720px",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
    overflow: "hidden",
  },
  modalHeader: {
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
    gap: "12px",
  },
  avatarCircle: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
    color: "#C2185B",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "18px",
  },
  motherName: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "700",
  },
  idBadge: {
    fontSize: "11px",
    backgroundColor: "rgba(255,255,255,0.25)",
    padding: "2px 8px",
    borderRadius: "4px",
    fontWeight: "600",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#FFFFFF",
    fontSize: "22px",
    cursor: "pointer",
  },
  modalBody: {
    padding: "20px 24px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  sectionCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: "10px",
    padding: "14px 18px",
    border: "1px solid #E2E8F0",
  },
  sectionTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
    marginBottom: "10px",
    display: "flex",
    alignItems: "center",
  },
  progressContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  progressLabels: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11px",
  },
  progressTrack: {
    height: "10px",
    backgroundColor: "#E2E8F0",
    borderRadius: "5px",
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#C2185B",
    borderRadius: "5px",
    transition: "width 0.5s ease",
  },
  eddRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
    marginTop: "4px",
  },
  alertCard: {
    backgroundColor: "#FFEBEE",
    border: "1px solid #FFCDD2",
    borderRadius: "10px",
    padding: "14px 18px",
  },
  alertCardHeader: {
    display: "flex",
    alignItems: "center",
    marginBottom: "8px",
  },
  alertItem: {
    fontSize: "12px",
    color: "#C62828",
    lineHeight: "1.5",
    marginBottom: "4px",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "10px",
  },
  infoItem: {
    display: "flex",
    flexDirection: "column",
  },
  infoLabel: {
    fontSize: "11px",
    color: "#64748B",
    fontWeight: "600",
  },
  infoVal: {
    fontSize: "13px",
    color: "#1E293B",
    fontWeight: "600",
  },
  bloodVal: {
    fontSize: "12px",
    color: "#C2185B",
    fontWeight: "800",
    backgroundColor: "#FCE4EC",
    padding: "2px 6px",
    borderRadius: "4px",
    display: "inline-block",
    width: "fit-content",
  },
  timelineWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginTop: "6px",
  },
  timelineStep: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
  },
  timelineBadge: {
    width: "28px",
    height: "28px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "13px",
    fontWeight: "700",
    flexShrink: 0,
    marginTop: "2px",
  },
  timelineContent: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #E2E8F0",
  },
  stageTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#0D47A1",
  },
  stageWeek: {
    fontSize: "11px",
    color: "#64748B",
    fontWeight: "600",
  },
  stageDesc: {
    fontSize: "12px",
    color: "#475569",
    margin: "4px 0 6px 0",
  },
  statusChip: {
    fontSize: "10px",
    fontWeight: "700",
    padding: "2px 6px",
    borderRadius: "4px",
    display: "inline-block",
  },
  modalFooter: {
    padding: "14px 24px",
    backgroundColor: "#F1F5F9",
    borderTop: "1px solid #E2E8F0",
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    flexWrap: "wrap",
  },
  pdfBtn: {
    padding: "9px 14px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#D32F2F",
    color: "#FFF",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  editBtn: {
    padding: "9px 14px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#EF6C00",
    color: "#FFF",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  closeFooterBtn: {
    padding: "9px 16px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    backgroundColor: "#FFF",
    color: "#475569",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default MaternalProfileModal;
