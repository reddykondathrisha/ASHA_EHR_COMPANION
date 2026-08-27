import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import {
  FiX,
  FiUser,
  FiActivity,
  FiHeart,
  FiSmile,
  FiVideo,
  FiEdit,
  FiFileText,
  FiCpu,
} from "react-icons/fi";
import { generatePatientPDF } from "../../utils/pdfGenerator";

const PatientProfileModal = ({
  patient,
  onClose,
  onEdit,
  maternalRecords = [],
  childRecords = [],
  consultationRecords = [],
  onAIAnalysisComplete,
}) => {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(
    patient?.possibleCondition ? {
      prediction: patient.possibleCondition,
      riskLevel: patient.riskLevel,
      possibleCondition: patient.possibleCondition,
      recommendation: patient.recommendation,
      confidence: patient.confidence,
    } : null
  );

  if (!patient) return null;

  // Filter linked records
  const patientNameLower = (patient.fullName || patient.patientName || patient.name || "").toLowerCase();
  const pId = patient.patientId || patient._id;
  const linkedMaternal = maternalRecords.filter(
    (m) => (m.motherName || m.name || "").toLowerCase().includes(patientNameLower)
  );
  const linkedChild = childRecords.filter(
    (c) => (c.motherName || "").toLowerCase().includes(patientNameLower) || (c.childName || "").toLowerCase().includes(patientNameLower)
  );
  const linkedConsultations = consultationRecords.filter(
    (cs) => cs.patientId === pId || (cs.patientName || "").toLowerCase().includes(patientNameLower)
  );

  const runAiPredict = async () => {
    try {
      setAiLoading(true);
      const res = await axios.post(`${API_BASE_URL}/ai-predict`, {
        patientId: pId,
        symptoms: patient.symptoms || "General Health Inspection",
      });

      setAiResult(res.data);

      if (patient._id) {
        await axios.put(`${API_BASE_URL}/save-ai-result/${patient._id}`, {
          riskLevel: res.data.riskLevel,
          possibleCondition: res.data.possibleCondition,
          recommendation: res.data.recommendation,
          confidence: res.data.confidence,
        });
      }

      if (onAIAnalysisComplete) onAIAnalysisComplete();
    } catch (err) {
      console.error("AI Analysis error:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const pName = patient.fullName || patient.patientName || patient.name || "Patient";
  const formattedId = pId ? `#${pId}` : "#PAT-EHR";

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modalCard}>
        {/* Top Header Bar */}
        <div style={styles.modalHeader}>
          <div style={styles.headerTitleGroup}>
            <div style={styles.avatarCircle}>
              {pName[0].toUpperCase()}
            </div>
            <div>
              <h2 style={styles.patientName}>{pName}</h2>
              <span style={styles.idBadge}>{formattedId}</span>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {/* Content Body */}
        <div style={styles.modalBody}>
          {/* Section 1: Personal Information */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>
              <FiUser style={{ marginRight: 6, color: "#1976D2" }} /> Personal Information
            </div>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Age / Gender:</span>
                <span style={styles.infoVal}>{patient.age ? `${patient.age} yrs` : "N/A"} • {patient.gender || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Village / Area:</span>
                <span style={styles.infoVal}>{patient.village || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Phone Number:</span>
                <span style={styles.infoVal}>{patient.phone || patient.contact || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Registered On:</span>
                <span style={styles.infoVal}>
                  {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString("en-IN") : "N/A"}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Symptoms & Medical History */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>
              <FiActivity style={{ marginRight: 6, color: "#1976D2" }} /> Symptoms & Vaccination
            </div>
            <div style={styles.infoGrid}>
              <div style={styles.infoItemFull}>
                <span style={styles.infoLabel}>Recorded Symptoms:</span>
                <span style={styles.infoVal}>{patient.symptoms || "No specific symptoms reported."}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Vaccine Name:</span>
                <span style={styles.infoVal}>{patient.vaccineName || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Due Date:</span>
                <span style={styles.infoVal}>{patient.dueDate || "N/A"}</span>
              </div>
              <div style={styles.infoItem}>
                <span style={styles.infoLabel}>Vaccination Status:</span>
                <span
                  style={{
                    ...styles.badge,
                    ...(patient.vaccinationStatus === "Completed"
                      ? styles.badgeGreen
                      : styles.badgeOrange),
                  }}
                >
                  {patient.vaccinationStatus || "Pending"}
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: AI Risk Prediction Assessment */}
          <div style={styles.sectionCard}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={styles.sectionTitle}>
                <FiCpu style={{ marginRight: 6, color: "#2E7D32" }} /> AI Health Risk Assessment
              </div>
              <button style={styles.aiBtn} onClick={runAiPredict} disabled={aiLoading}>
                {aiLoading ? "Analyzing..." : "🤖 Run AI Analysis"}
              </button>
            </div>

            {aiResult ? (
              <div style={styles.aiBox}>
                <div style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
                  <span
                    style={{
                      ...styles.badge,
                      ...(aiResult.riskLevel === "High"
                        ? styles.badgeRed
                        : aiResult.riskLevel === "Moderate"
                        ? styles.badgeOrange
                        : styles.badgeGreen),
                    }}
                  >
                    Risk Level: {aiResult.riskLevel || "Low"}
                  </span>
                  {aiResult.confidence && (
                    <span style={styles.confidenceText}>Confidence: {aiResult.confidence}</span>
                  )}
                </div>
                {aiResult.possibleCondition && (
                  <p style={{ margin: "4px 0", fontSize: "13px" }}>
                    <strong>Possible Condition:</strong> {aiResult.possibleCondition}
                  </p>
                )}
                {aiResult.recommendation && (
                  <p style={{ margin: "4px 0", fontSize: "13px", color: "#37474F" }}>
                    <strong>Recommendation:</strong> {aiResult.recommendation}
                  </p>
                )}
              </div>
            ) : (
              <p style={{ fontSize: "13px", color: "#78909C", margin: "8px 0 0 0" }}>
                Click "Run AI Analysis" to generate clinical risk prediction based on patient symptoms.
              </p>
            )}
          </div>

          {/* Section 4: Maternal Health Records (if applicable) */}
          {patient.gender === "Female" && (
            <div style={styles.sectionCard}>
              <div style={styles.sectionTitle}>
                <FiHeart style={{ marginRight: 6, color: "#C2185B" }} /> Linked Maternal Records ({linkedMaternal.length})
              </div>
              {linkedMaternal.length > 0 ? (
                linkedMaternal.map((m, i) => (
                  <div key={i} style={styles.subItemRow}>
                    <span>Mother: <strong>{m.motherName || m.name}</strong> • EDD: {m.edd || m.dueDate || "N/A"}</span>
                    <span
                      style={{
                        ...styles.badge,
                        ...(m.highRisk ? styles.badgeRed : styles.badgeGreen),
                      }}
                    >
                      {m.highRisk ? "⚠️ HIGH RISK" : "Normal"}
                    </span>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: "12px", color: "#90A4AE", margin: 0 }}>No linked maternal records found.</p>
              )}
            </div>
          )}

          {/* Section 5: Child Records */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>
              <FiSmile style={{ marginRight: 6, color: "#2E7D32" }} /> Linked Child Records ({linkedChild.length})
            </div>
            {linkedChild.length > 0 ? (
              linkedChild.map((ch, i) => (
                <div key={i} style={styles.subItemRow}>
                  <span>Child: <strong>{ch.childName || ch.name}</strong> • Nutrition: {ch.nutritionStatus || "Normal"}</span>
                  <span style={{ ...styles.badge, ...styles.badgeGreen }}>{ch.vaccinationStatus || "Pending"}</span>
                </div>
              ))
            ) : (
              <p style={{ fontSize: "12px", color: "#90A4AE", margin: 0 }}>No linked child health records found.</p>
            )}
          </div>

          {/* Section 6: Telemedicine History */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionTitle}>
              <FiVideo style={{ marginRight: 6, color: "#7B1FA2" }} /> Teleconsultation History ({linkedConsultations.length})
            </div>
            {linkedConsultations.length > 0 ? (
              linkedConsultations.map((cs, i) => (
                <div key={i} style={styles.subItemRow}>
                  <span>Doctor: {cs.doctorName || cs.doctor || "Specialist"} • {cs.symptoms || "Checkup"}</span>
                  <span style={{ ...styles.badge, ...styles.badgeBlue }}>{cs.status || "Completed"}</span>
                </div>
              ))
            ) : (
              <p style={{ fontSize: "12px", color: "#90A4AE", margin: 0 }}>No past teleconsultations recorded.</p>
            )}
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div style={styles.modalFooter}>
          <button
            style={styles.pdfBtn}
            onClick={() => generatePatientPDF(patient)}
          >
            <FiFileText style={{ marginRight: 6 }} /> Download PDF Report
          </button>

          <button
            style={styles.editBtn}
            onClick={() => {
              onClose();
              onEdit(patient);
            }}
          >
            <FiEdit style={{ marginRight: 6 }} /> Edit Patient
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
    maxWidth: "680px",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
    overflow: "hidden",
  },
  modalHeader: {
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
    gap: "12px",
  },
  avatarCircle: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "800",
    fontSize: "18px",
  },
  patientName: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "700",
  },
  idBadge: {
    fontSize: "11px",
    backgroundColor: "rgba(255,255,255,0.2)",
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
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "10px",
  },
  infoItem: {
    display: "flex",
    flexDirection: "column",
  },
  infoItemFull: {
    gridColumn: "1 / -1",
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
  aiBtn: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#2E7D32",
    color: "#FFF",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
  aiBox: {
    backgroundColor: "#EFF6FF",
    borderLeft: "4px solid #1976D2",
    padding: "10px 14px",
    borderRadius: "6px",
    marginTop: "8px",
  },
  confidenceText: {
    fontSize: "11px",
    color: "#1976D2",
    fontWeight: "600",
    alignSelf: "center",
  },
  subItemRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "6px 0",
    borderBottom: "1px dashed #CBD5E1",
    fontSize: "12px",
  },
  badge: {
    padding: "3px 8px",
    borderRadius: "10px",
    fontSize: "11px",
    fontWeight: "700",
  },
  badgeGreen: { backgroundColor: "#E8F5E9", color: "#2E7D32" },
  badgeOrange: { backgroundColor: "#FFF3E0", color: "#EF6C00" },
  badgeRed: { backgroundColor: "#FFEBEE", color: "#D32F2F" },
  badgeBlue: { backgroundColor: "#E3F2FD", color: "#1976D2" },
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

export default PatientProfileModal;
