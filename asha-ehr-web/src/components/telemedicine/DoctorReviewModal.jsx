import React, { useState, useEffect } from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import {
  FiX,
  FiUser,
  FiActivity,
  FiAlertTriangle,
  FiPlus,
  FiTrash2,
  FiSend,
  FiShield
} from "react-icons/fi";

const DoctorReviewModal = ({ show, onClose, consultation, onSubmitResponse, loading }) => {
  const [clinicalImpression, setClinicalImpression] = useState("");
  const [doctorAdvice, setDoctorAdvice] = useState("");
  const [treatmentPlan, setTreatmentPlan] = useState("");
  const [referral, setReferral] = useState("No Referral");
  const [referralReason, setReferralReason] = useState("");
  const [followUpOption, setFollowUpOption] = useState("No Follow-up");
  const [customFollowUpDate, setCustomFollowUpDate] = useState("");
  
  // Multi-item Prescription List State
  const [medicines, setMedicines] = useState([]);

  useEffect(() => {
    if (consultation) {
      setClinicalImpression(consultation.clinicalImpression || consultation.diagnosis || "");
      setDoctorAdvice(consultation.doctorAdvice || consultation.advice || "");
      setTreatmentPlan(consultation.treatmentPlan || "");
      setReferral(consultation.referral || "No Referral");
      setReferralReason(consultation.referralReason || "");
      setFollowUpOption(consultation.followUpOption || "No Follow-up");
      setCustomFollowUpDate(consultation.followUpDate || "");

      // Parse prescription if string or array
      if (Array.isArray(consultation.prescription)) {
        setMedicines(consultation.prescription);
      } else if (typeof consultation.prescription === "string" && consultation.prescription.trim()) {
        try {
          const parsed = JSON.parse(consultation.prescription);
          if (Array.isArray(parsed)) setMedicines(parsed);
          else setMedicines([{ medicineName: consultation.prescription, dosage: "", frequency: "", duration: "", instructions: "" }]);
        } catch {
          setMedicines([{ medicineName: consultation.prescription, dosage: "", frequency: "", duration: "", instructions: "" }]);
        }
      } else {
        setMedicines([]);
      }
    }
  }, [consultation]);

  if (!show || !consultation) return null;

  const handleAddMedicine = () => {
    setMedicines([
      ...medicines,
      { medicineName: "", dosage: "", frequency: "", duration: "", instructions: "" }
    ]);
  };

  const handleRemoveMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const calculateFollowUpDate = () => {
    if (followUpOption === "Custom Date") return customFollowUpDate;
    if (followUpOption === "No Follow-up") return "";
    const days = parseInt(followUpOption.replace(/\D/g, ""), 10);
    if (isNaN(days)) return "";
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clinicalImpression.trim()) {
      alert("Clinical Impression / Diagnosis is required before submitting consultation.");
      return;
    }

    const calculatedDate = calculateFollowUpDate();
    const isReferred = referral !== "No Referral";
    const status = isReferred ? "REFERRED" : "COMPLETED";

    const doctorData = {
      clinicalImpression: clinicalImpression.trim(),
      doctorAdvice: doctorAdvice.trim(),
      treatmentPlan: treatmentPlan.trim(),
      prescription: medicines,
      referral,
      referralReason: isReferred ? referralReason.trim() : "",
      followUpDate: calculatedDate,
      followUpOption,
      status,
      consultationStatus: status,
      doctorName: consultation.doctorName || "Dr. Priya Sharma",
      doctorId: consultation.doctorId || "DOC-1001"
    };

    onSubmitResponse(consultation._id || consultation.consultationId, doctorData);
  };

  const pName = consultation.patientName || consultation.name || "Patient";
  const pId = consultation.patientId || consultation._id || "N/A";

  return (
    <div style={styles.overlay}>
      <div style={styles.modalContainer}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <div style={styles.headerLeft}>
            <div style={styles.doctorBadge}>DOCTOR CLINICAL REVIEW</div>
            <h2 style={styles.modalTitle}>Clinical Assessment — {pName}</h2>
            <span style={styles.patientSub}>Patient ID: {pId} • Village: {consultation.village || "N/A"}</span>
          </div>
          <button style={styles.closeBtn} onClick={onClose} title="Close Modal">
            <FiX size={20} />
          </button>
        </div>

        {/* Modal Body Content */}
        <div style={styles.modalBody}>
          {/* Section 1: Patient EHR Summary */}
          <Card style={styles.sectionCard}>
            <h4 style={styles.sectionHeading}>
              <FiUser style={{ marginRight: "8px", color: "#1565C0" }} />
              Patient Demographic & Clinical History
            </h4>
            <div style={styles.grid3}>
              <div><strong>Age / Gender:</strong> {consultation.age || "N/A"} yrs / {consultation.gender || "Female"}</div>
              <div><strong>Blood Group:</strong> {consultation.bloodGroup || "O+"}</div>
              <div><strong>Contact Phone:</strong> {consultation.phone || "N/A"}</div>
              <div><strong>Medical History:</strong> {consultation.medicalHistory || "None recorded"}</div>
              <div><strong>Known Allergies:</strong> <span style={{ color: consultation.allergies?.toLowerCase().includes("no") ? "#2E7D32" : "#C62828", fontWeight: "700" }}>{consultation.allergies || "No known allergies"}</span></div>
              <div><strong>Submitted Date:</strong> {consultation.createdAt ? new Date(consultation.createdAt).toLocaleDateString("en-IN") : "Today"}</div>
            </div>
          </Card>

          {/* Section 2: Clinical Vitals & Vitals Display */}
          <Card style={styles.sectionCard}>
            <h4 style={styles.sectionHeading}>
              <FiActivity style={{ marginRight: "8px", color: "#00838F" }} />
              Vitals & Recorded Vitals
            </h4>
            <div style={styles.vitalsRow}>
              <div style={styles.vitalPill}>
                <span style={styles.vitalLabel}>Temp</span>
                <span style={styles.vitalVal}>{consultation.temperature || "Not entered"}</span>
              </div>
              <div style={styles.vitalPill}>
                <span style={styles.vitalLabel}>Blood Pressure</span>
                <span style={styles.vitalVal}>{consultation.bloodPressure || consultation.bp || "Not entered"}</span>
              </div>
              <div style={styles.vitalPill}>
                <span style={styles.vitalLabel}>Pulse Rate</span>
                <span style={styles.vitalVal}>{consultation.pulseRate || consultation.pulse || "Not entered"}</span>
              </div>
              <div style={styles.vitalPill}>
                <span style={styles.vitalLabel}>SpO2</span>
                <span style={styles.vitalVal}>{consultation.oxygenLevel || consultation.spo2 || "Not entered"}</span>
              </div>
              <div style={styles.vitalPill}>
                <span style={styles.vitalLabel}>Weight</span>
                <span style={styles.vitalVal}>{consultation.weight ? `${consultation.weight} kg` : "Not entered"}</span>
              </div>
              <div style={styles.vitalPill}>
                <span style={styles.vitalLabel}>Blood Sugar</span>
                <span style={styles.vitalVal}>{consultation.bloodSugar ? `${consultation.bloodSugar} mg/dL` : "Not entered"}</span>
              </div>
            </div>
          </Card>

          {/* Section 3: Symptoms & ASHA Observations */}
          <Card style={styles.sectionCard}>
            <h4 style={styles.sectionHeading}>
              <FiAlertTriangle style={{ marginRight: "8px", color: "#E65100" }} />
              Symptoms & ASHA Clinical Observations
            </h4>
            <div style={{ marginBottom: "10px" }}>
              <strong>Patient Complaints / Symptoms:</strong>
              <p style={styles.textBlock}>{consultation.symptoms || "No symptoms specified."}</p>
            </div>
            {consultation.ashaObservations && (
              <div>
                <strong>ASHA Worker Observations:</strong>
                <p style={styles.textBlock}>{consultation.ashaObservations}</p>
              </div>
            )}
          </Card>

          {/* Section 4: AI Risk Support Disclaimer Notice */}
          <Card style={{ ...styles.sectionCard, backgroundColor: "#F1F8E9", border: "1px solid #C8E6C9" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <FiShield size={20} color="#2E7D32" />
              <div>
                <strong style={{ color: "#2E7D32" }}>AI Decision Support Reference</strong>
                <p style={{ margin: 0, fontSize: "12px", color: "#37474F" }}>
                  AI Risk Level: <strong>{consultation.aiRiskLevel || "Baseline"}</strong> • Score: <strong>{consultation.aiRiskScore || 15}%</strong>
                </p>
                <p style={{ margin: "4px 0 0 0", fontSize: "11px", color: "#546E7A", italic: "true" }}>
                  * AI-assisted decision support only. Final clinical decisions must be made by a qualified healthcare professional.
                </p>
              </div>
            </div>
          </Card>

          {/* Section 5: DOCTOR CLINICAL RESPONSE FORM */}
          <form onSubmit={handleSubmit}>
            <Card style={{ ...styles.sectionCard, border: "1.5px solid #1565C0", backgroundColor: "#FAFAFA" }}>
              <h3 style={{ ...styles.sectionHeading, color: "#0D47A1", fontSize: "16px" }}>
                Doctor Clinical Impression & Treatment
              </h3>

              {/* Clinical Impression */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Clinical Impression / Primary Diagnosis <span style={{ color: "#C62828" }}>*</span>
                </label>
                <textarea
                  rows={3}
                  value={clinicalImpression}
                  onChange={(e) => setClinicalImpression(e.target.value)}
                  placeholder="Enter medical impression, clinical diagnosis, or diagnostic notes..."
                  style={styles.textarea}
                  required
                />
              </div>

              {/* Doctor Advice */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Doctor's Advice & Patient Instructions</label>
                <textarea
                  rows={2}
                  value={doctorAdvice}
                  onChange={(e) => setDoctorAdvice(e.target.value)}
                  placeholder="e.g. Increase fluid intake, rest for 3 days, avoid heavy physical exertion..."
                  style={styles.textarea}
                />
              </div>

              {/* Treatment Plan */}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Treatment Plan Summary</label>
                <textarea
                  rows={2}
                  value={treatmentPlan}
                  onChange={(e) => setTreatmentPlan(e.target.value)}
                  placeholder="e.g. Symptomatic management with antipyretics and hydration monitoring..."
                  style={styles.textarea}
                />
              </div>

              {/* PRESCRIPTION EDITOR */}
              <div style={{ marginTop: "16px", marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <label style={{ ...styles.label, margin: 0, fontSize: "14px", color: "#0D47A1" }}>
                    Prescription Medications ({medicines.length})
                  </label>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddMedicine} icon={<FiPlus />}>
                    Add Medication
                  </Button>
                </div>

                {medicines.length === 0 ? (
                  <p style={{ fontSize: "13px", color: "#78909C", fontStyle: "italic", margin: 0 }}>
                    No prescription medications added. Click "Add Medication" if pharmacotherapy is required.
                  </p>
                ) : (
                  medicines.map((med, idx) => (
                    <div key={idx} style={styles.medRow}>
                      <div style={{ flex: 2 }}>
                        <input
                          type="text"
                          placeholder="Medicine Name (e.g. Paracetamol)"
                          value={med.medicineName || ""}
                          onChange={(e) => handleMedicineChange(idx, "medicineName", e.target.value)}
                          style={styles.tableInput}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Dosage (500mg)"
                          value={med.dosage || ""}
                          onChange={(e) => handleMedicineChange(idx, "dosage", e.target.value)}
                          style={styles.tableInput}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Frequency (BD)"
                          value={med.frequency || ""}
                          onChange={(e) => handleMedicineChange(idx, "frequency", e.target.value)}
                          style={styles.tableInput}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Duration (5 days)"
                          value={med.duration || ""}
                          onChange={(e) => handleMedicineChange(idx, "duration", e.target.value)}
                          style={styles.tableInput}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Instructions (After food)"
                          value={med.instructions || ""}
                          onChange={(e) => handleMedicineChange(idx, "instructions", e.target.value)}
                          style={styles.tableInput}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMedicine(idx)}
                        style={styles.deleteMedBtn}
                        title="Remove Medication"
                      >
                        <FiTrash2 size={16} color="#C62828" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* REFERRAL & FOLLOW-UP SELECTION */}
              <div style={styles.grid2}>
                <div>
                  <label style={styles.label}>Referral Recommendation</label>
                  <select
                    value={referral}
                    onChange={(e) => setReferral(e.target.value)}
                    style={styles.select}
                  >
                    <option value="No Referral">No Referral Required</option>
                    <option value="PHC (Primary Health Centre)">PHC (Primary Health Centre)</option>
                    <option value="CHC (Community Health Centre)">CHC (Community Health Centre)</option>
                    <option value="District Hospital">District Hospital</option>
                    <option value="Emergency Referral">Emergency Referral</option>
                  </select>

                  {referral !== "No Referral" && (
                    <div style={{ marginTop: "10px" }}>
                      <label style={styles.label}>Referral Reason</label>
                      <textarea
                        rows={2}
                        value={referralReason}
                        onChange={(e) => setReferralReason(e.target.value)}
                        placeholder="Reason for specialist/facility referral..."
                        style={styles.textarea}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label style={styles.label}>Follow-up Timeline</label>
                  <select
                    value={followUpOption}
                    onChange={(e) => setFollowUpOption(e.target.value)}
                    style={styles.select}
                  >
                    <option value="No Follow-up">No Follow-up Needed</option>
                    <option value="7 Days">7 Days</option>
                    <option value="14 Days">14 Days</option>
                    <option value="30 Days">30 Days</option>
                    <option value="Custom Date">Custom Date</option>
                  </select>

                  {followUpOption === "Custom Date" && (
                    <div style={{ marginTop: "10px" }}>
                      <label style={styles.label}>Select Date</label>
                      <input
                        type="date"
                        value={customFollowUpDate}
                        onChange={(e) => setCustomFollowUpDate(e.target.value)}
                        style={styles.select}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Controls */}
              <div style={styles.submitRow}>
                <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" icon={<FiSend />} disabled={loading}>
                  {loading ? "Submitting Clinical Response..." : "Submit Consultation"}
                </Button>
              </div>
            </Card>
          </form>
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
    padding: "16px",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    maxWidth: "900px",
    width: "100%",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 12px 40px rgba(0, 0, 0, 0.25)",
    overflow: "hidden",
  },
  modalHeader: {
    padding: "20px 24px",
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  doctorBadge: {
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.8px",
    color: "#90CAF9",
  },
  modalTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "800",
    color: "#FFFFFF",
  },
  patientSub: {
    fontSize: "12px",
    color: "#E3F2FD",
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#FFFFFF",
    cursor: "pointer",
    padding: "4px",
  },
  modalBody: {
    padding: "20px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  sectionCard: {
    padding: "16px",
    borderRadius: "10px",
    border: "1px solid #E0E0E0",
  },
  sectionHeading: {
    margin: "0 0 12px 0",
    fontSize: "14px",
    fontWeight: "700",
    color: "#37474F",
    display: "flex",
    alignItems: "center",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "10px",
    fontSize: "13px",
    color: "#37474F",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "16px",
    marginTop: "12px",
  },
  vitalsRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  vitalPill: {
    backgroundColor: "#F5F5F5",
    padding: "8px 14px",
    borderRadius: "8px",
    display: "flex",
    flexDirection: "column",
    minWidth: "110px",
    border: "1px solid #EEEEEE",
  },
  vitalLabel: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  vitalVal: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#1565C0",
  },
  textBlock: {
    backgroundColor: "#F9F9F9",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #ECEFF1",
    fontSize: "13px",
    color: "#37474F",
    margin: "4px 0 0 0",
  },
  fieldGroup: {
    marginBottom: "14px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
    marginBottom: "6px",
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
    fontFamily: "inherit",
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    color: "#37474F",
    backgroundColor: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
  },
  medRow: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    marginBottom: "8px",
    flexWrap: "wrap",
  },
  tableInput: {
    width: "100%",
    padding: "8px 10px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    fontSize: "12px",
    outline: "none",
    boxSizing: "border-box",
  },
  deleteMedBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "6px",
  },
  submitRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "20px",
  },
};

export default DoctorReviewModal;
