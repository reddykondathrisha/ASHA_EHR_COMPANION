import React from "react";
import {
  FaTimes,
  FaPrint,
  FaFilePrescription,
  FaUserMd,
  FaHospital,
  FaHeartbeat,
  FaShieldAlt,
  FaShareSquare
} from "react-icons/fa";

const PrescriptionModal = ({ show, consultation, onClose }) => {
  if (!show || !consultation) return null;

  const handlePrint = () => {
    window.print();
  };

  // Parse prescription array
  let medicines = [];
  if (Array.isArray(consultation.prescription)) {
    medicines = consultation.prescription;
  } else if (typeof consultation.prescription === "string" && consultation.prescription.trim()) {
    try {
      const parsed = JSON.parse(consultation.prescription);
      if (Array.isArray(parsed)) medicines = parsed;
      else medicines = [{ medicineName: consultation.prescription, dosage: "", frequency: "", duration: "", instructions: "" }];
    } catch {
      medicines = [{ medicineName: consultation.prescription, dosage: "", frequency: "", duration: "", instructions: "" }];
    }
  }

  const pName = consultation.patientName || consultation.name || "Patient";
  const pId = consultation.patientId || consultation._id || "N/A";
  const docName = consultation.doctorName || "Dr. Priya Sharma";
  const status = (consultation.status || "COMPLETED").toUpperCase();

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Modal Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleGroup}>
            <FaFilePrescription size={22} color="#ffffff" />
            <div>
              <h3 style={styles.title}>Doctor Consultation Response & Prescription</h3>
              <p style={styles.subtitle}>ASHA EHR Companion • Primary Healthcare Clinical Referral</p>
            </div>
          </div>
          <button onClick={onClose} style={styles.closeBtn} title="Close Modal">
            <FaTimes size={18} />
          </button>
        </div>

        {/* Printable Prescription Content */}
        <div style={styles.body} id="printable-prescription">
          {/* Hospital Header Banner */}
          <div style={styles.hospitalBanner}>
            <div style={styles.hospLogoSection}>
              <FaHospital size={28} color="#1976D2" />
              <div>
                <h4 style={styles.hospName}>Government Primary Health Centre (PHC)</h4>
                <p style={styles.hospSub}>Tele-Consultation & Clinical Referral Services</p>
              </div>
            </div>
            <div style={styles.docHeaderSection}>
              <span style={styles.docName}>
                <FaUserMd size={14} color="#0D47A1" style={{ marginRight: "4px" }} />
                {docName}
              </span>
              <span style={styles.docSpec}>General Physician / Medical Officer</span>
            </div>
          </div>

          <hr style={styles.divider} />

          {/* Patient Details Row */}
          <div style={styles.sectionGrid}>
            <div style={styles.infoBlock}>
              <span style={styles.blockLabel}>Patient Name</span>
              <span style={styles.blockValue}>{pName}</span>
            </div>
            <div style={styles.infoBlock}>
              <span style={styles.blockLabel}>Patient ID</span>
              <span style={styles.blockValue}>{pId}</span>
            </div>
            <div style={styles.infoBlock}>
              <span style={styles.blockLabel}>Age / Gender</span>
              <span style={styles.blockValue}>
                {consultation.age ? `${consultation.age} Yrs` : "N/A"} / {consultation.gender || "Female"}
              </span>
            </div>
            <div style={styles.infoBlock}>
              <span style={styles.blockLabel}>Village / Phone</span>
              <span style={styles.blockValue}>{consultation.village || "N/A"} ({consultation.phone || "N/A"})</span>
            </div>
            <div style={styles.infoBlock}>
              <span style={styles.blockLabel}>Consultation Date</span>
              <span style={styles.blockValue}>
                {consultation.createdAt
                  ? new Date(consultation.createdAt).toLocaleDateString("en-IN")
                  : new Date().toLocaleDateString("en-IN")}
              </span>
            </div>
            <div style={styles.infoBlock}>
              <span style={styles.blockLabel}>Status</span>
              <span style={{ ...styles.blockValue, color: status.includes("REFER") ? "#C62828" : "#2E7D32", fontWeight: "800" }}>
                {status}
              </span>
            </div>
          </div>

          {/* Vitals Summary Strip */}
          <div style={styles.vitalsStrip}>
            <h5 style={styles.vitalsTitle}>
              <FaHeartbeat color="#00838F" style={{ marginRight: "6px" }} />
              Recorded Clinical Vitals
            </h5>
            <div style={styles.vitalsGrid}>
              <div><strong>Temp:</strong> {consultation.temperature || "N/A"}</div>
              <div><strong>BP:</strong> {consultation.bloodPressure || consultation.bp || "N/A"}</div>
              <div><strong>Pulse:</strong> {consultation.pulseRate || consultation.pulse || "N/A"}</div>
              <div><strong>SpO2:</strong> {consultation.oxygenLevel || consultation.spo2 || "N/A"}</div>
              <div><strong>Weight:</strong> {consultation.weight ? `${consultation.weight} kg` : "N/A"}</div>
              <div><strong>Sugar:</strong> {consultation.bloodSugar ? `${consultation.bloodSugar} mg/dL` : "N/A"}</div>
            </div>
          </div>

          {/* Symptoms & ASHA Observations */}
          <div style={styles.clinicalBlock}>
            <span style={styles.blockLabel}>Patient Complaints & ASHA Notes:</span>
            <p style={styles.clinicalText}>
              {consultation.symptoms || "General clinical review requested."}
              {consultation.ashaObservations ? ` | ASHA Notes: ${consultation.ashaObservations}` : ""}
            </p>
          </div>

          {/* Clinical Impression & Diagnosis */}
          <div style={styles.clinicalBlockHighlight}>
            <span style={{ ...styles.blockLabel, color: "#0D47A1" }}>Doctor Clinical Impression / Diagnosis:</span>
            <p style={{ ...styles.clinicalText, fontWeight: "700", color: "#0D47A1" }}>
              {consultation.clinicalImpression || consultation.diagnosis || "Symptomatic Evaluation Completed"}
            </p>
          </div>

          {/* Doctor Advice & Treatment Plan */}
          {(consultation.doctorAdvice || consultation.treatmentPlan) && (
            <div style={styles.twoColRow}>
              {consultation.doctorAdvice && (
                <div style={styles.colCard}>
                  <span style={styles.blockLabel}>Doctor Advice:</span>
                  <p style={styles.clinicalText}>{consultation.doctorAdvice}</p>
                </div>
              )}
              {consultation.treatmentPlan && (
                <div style={styles.colCard}>
                  <span style={styles.blockLabel}>Treatment Plan:</span>
                  <p style={styles.clinicalText}>{consultation.treatmentPlan}</p>
                </div>
              )}
            </div>
          )}

          {/* Prescription Table */}
          <div style={styles.prescriptionSection}>
            <h5 style={styles.rxHeading}>💊 Prescription Medications (Rx)</h5>
            {medicines.length === 0 ? (
              <p style={{ fontSize: "12px", color: "#78909C", fontStyle: "italic", margin: "4px 0" }}>
                No prescription medications ordered for this consultation.
              </p>
            ) : (
              <table style={styles.rxTable}>
                <thead>
                  <tr style={styles.rxThRow}>
                    <th style={styles.rxTh}>Medicine Name</th>
                    <th style={styles.rxTh}>Dosage</th>
                    <th style={styles.rxTh}>Frequency</th>
                    <th style={styles.rxTh}>Duration</th>
                    <th style={styles.rxTh}>Instructions</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med, idx) => (
                    <tr key={idx} style={styles.rxTdRow}>
                      <td style={{ ...styles.rxTd, fontWeight: "700", color: "#0D47A1" }}>{med.medicineName || "Medication"}</td>
                      <td style={styles.rxTd}>{med.dosage || "As advised"}</td>
                      <td style={styles.rxTd}>{med.frequency || "BD"}</td>
                      <td style={styles.rxTd}>{med.duration || "3 days"}</td>
                      <td style={styles.rxTd}>{med.instructions || "After food"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Referral & Follow-up Row */}
          <div style={styles.referralStrip}>
            <div>
              <span style={styles.blockLabel}>Referral Status:</span>
              <span style={{ fontSize: "13px", fontWeight: "700", color: consultation.referral && consultation.referral !== "No Referral" ? "#C62828" : "#2E7D32" }}>
                <FaShareSquare style={{ marginRight: "4px" }} />
                {consultation.referral || "No Referral"}
              </span>
              {consultation.referralReason && (
                <div style={{ fontSize: "11px", color: "#546E7A", marginTop: "2px" }}>Reason: {consultation.referralReason}</div>
              )}
            </div>

            <div>
              <span style={styles.blockLabel}>Follow-up Date:</span>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#ED6C02" }}>
                {consultation.followUpDate || "No Follow-up Scheduled"}
              </span>
            </div>
          </div>

          {/* MANDATORY CLINICAL DISCLAIMER */}
          <div style={styles.disclaimerBox}>
            <FaShieldAlt size={16} color="#2E7D32" style={{ marginRight: "8px", flexShrink: 0 }} />
            <p style={styles.disclaimerText}>
              AI-assisted risk assessment is not a medical diagnosis. Prescription and treatment decisions are made by the attending clinician.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={styles.footer}>
          <button onClick={onClose} style={styles.secondaryBtn}>
            Close
          </button>
          <button onClick={handlePrint} style={styles.primaryBtn}>
            <FaPrint style={{ marginRight: "6px" }} /> Print Prescription Response
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1100,
    padding: "16px"
  },
  modal: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    maxWidth: "850px",
    width: "100%",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 12px 40px rgba(0, 0, 0, 0.25)",
    overflow: "hidden"
  },
  header: {
    padding: "16px 20px",
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  title: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "700"
  },
  subtitle: {
    margin: 0,
    fontSize: "11px",
    opacity: 0.85
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#FFFFFF",
    cursor: "pointer",
    padding: "4px"
  },
  body: {
    padding: "24px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "14px"
  },
  hospitalBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px"
  },
  hospLogoSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  hospName: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "800",
    color: "#0D47A1"
  },
  hospSub: {
    margin: 0,
    fontSize: "12px",
    color: "#64748B"
  },
  docHeaderSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end"
  },
  docName: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0F172A"
  },
  docSpec: {
    fontSize: "11px",
    color: "#64748B"
  },
  divider: {
    border: "none",
    borderTop: "2px solid #E2E8F0",
    margin: "4px 0"
  },
  sectionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "10px",
    backgroundColor: "#F8FAFC",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #E2E8F0"
  },
  infoBlock: {
    display: "flex",
    flexDirection: "column"
  },
  blockLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase"
  },
  blockValue: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#0F172A"
  },
  vitalsStrip: {
    backgroundColor: "#F1F8E9",
    border: "1px solid #C8E6C9",
    padding: "10px 14px",
    borderRadius: "8px"
  },
  vitalsTitle: {
    margin: "0 0 4px 0",
    fontSize: "12px",
    fontWeight: "700",
    color: "#2E7D32",
    display: "flex",
    alignItems: "center"
  },
  vitalsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "8px",
    fontSize: "12px",
    color: "#37474F"
  },
  clinicalBlock: {
    backgroundColor: "#FAFAFA",
    border: "1px solid #EEEEEE",
    padding: "10px 14px",
    borderRadius: "8px"
  },
  clinicalBlockHighlight: {
    backgroundColor: "#E3F2FD",
    border: "1px solid #BBDEFB",
    padding: "12px 14px",
    borderRadius: "8px"
  },
  twoColRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "10px"
  },
  colCard: {
    backgroundColor: "#F8FAFC",
    border: "1px solid #E2E8F0",
    padding: "10px 12px",
    borderRadius: "8px"
  },
  clinicalText: {
    margin: "4px 0 0 0",
    fontSize: "13px",
    color: "#334155"
  },
  prescriptionSection: {
    border: "1px solid #E2E8F0",
    borderRadius: "10px",
    padding: "14px",
    backgroundColor: "#FFFFFF"
  },
  rxHeading: {
    margin: "0 0 10px 0",
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1"
  },
  rxTable: {
    width: "100%",
    borderCollapse: "collapse"
  },
  rxThRow: {
    backgroundColor: "#F1F5F9"
  },
  rxTh: {
    padding: "8px 10px",
    fontSize: "11px",
    fontWeight: "700",
    color: "#475569",
    textAlign: "left",
    textTransform: "uppercase"
  },
  rxTdRow: {
    borderBottom: "1px solid #F1F5F9"
  },
  rxTd: {
    padding: "8px 10px",
    fontSize: "12px",
    color: "#334155"
  },
  referralStrip: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    border: "1px solid #E2E8F0",
    padding: "12px 16px",
    borderRadius: "10px",
    flexWrap: "wrap",
    gap: "10px"
  },
  disclaimerBox: {
    backgroundColor: "#E8F5E9",
    border: "1px solid #C8E6C9",
    padding: "10px 14px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center"
  },
  disclaimerText: {
    margin: 0,
    fontSize: "11.5px",
    color: "#2E7D32",
    fontWeight: "600"
  },
  footer: {
    padding: "14px 20px",
    backgroundColor: "#F8FAFC",
    borderTop: "1px solid #E2E8F0",
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px"
  },
  secondaryBtn: {
    backgroundColor: "#FFFFFF",
    color: "#475569",
    border: "1px solid #CBD5E1",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer"
  },
  primaryBtn: {
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    border: "none",
    padding: "8px 18px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center"
  }
};

export default PrescriptionModal;
