import React, { useState, useEffect } from "react";
import {
  FiX,
  FiUser,
  FiCalendar,
  FiActivity,
  FiAlertTriangle,
  FiHeart,
  FiClipboard
} from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { getTodayLocalDateStr } from "../../utils/dateUtils";
import { handleFormSave } from "../../utils/offlineEngine";

const HomeVisitModal = ({
  show,
  onClose,
  patients = [],
  onSaveSuccess,
  editVisit = null,
  showToast
}) => {
  const workerId = localStorage.getItem("workerId") || "ASH-1001";
  const todayStr = getTodayLocalDateStr();

  const [saving, setSaving] = useState(false);
  const [aiRisk, setAiRisk] = useState(null);

  // Form State
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [visitDate, setVisitDate] = useState(todayStr);
  const [reasonForVisit, setReasonForVisit] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [symptomsObserved, setSymptomsObserved] = useState("");

  // Vitals MUST start empty!
  const [vitals, setVitals] = useState({
    temperature: "",
    systolic: "",
    diastolic: "",
    pulse: "",
    spo2: "",
    weight: "",
    bloodSugar: "",
    hb: "",
  });

  const [medicationAdherence, setMedicationAdherence] = useState("Taking regularly");
  const [medicationAdherenceNotes, setMedicationAdherenceNotes] = useState("");
  const [generalObservations, setGeneralObservations] = useState("");
  const [referralStatus, setReferralStatus] = useState("No Referral");
  const [referralNotes, setReferralNotes] = useState("");
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");

  // Initialize or populate form for Edit/New
  useEffect(() => {
    if (editVisit) {
      const pId = editVisit.patientId;
      setSelectedPatientId(pId);
      const foundP = patients.find((p) => (p._id || p.patientId) === pId || p.patientId === pId);
      setSelectedPatient(foundP || { patientId: pId, patientName: editVisit.patientName });

      setVisitDate(editVisit.visitDate || todayStr);
      setReasonForVisit(editVisit.reasonForVisit || "Routine Follow-up");
      setCustomReason(editVisit.customReason || "");
      setSymptomsObserved(editVisit.symptomsObserved || "");

      const cm = editVisit.clinicalMeasurements || {};
      setVitals({
        temperature: cm.temperature || editVisit.temperature || "",
        systolic: cm.systolic || editVisit.systolic || "",
        diastolic: cm.diastolic || editVisit.diastolic || "",
        pulse: cm.pulse || editVisit.pulse || "",
        spo2: cm.spo2 || editVisit.spo2 || "",
        weight: cm.weight || editVisit.weight || "",
        bloodSugar: cm.bloodSugar || editVisit.bloodSugar || "",
        hb: cm.hb || editVisit.hb || "",
      });

      setMedicationAdherence(editVisit.medicationAdherence || "Taking regularly");
      setMedicationAdherenceNotes(editVisit.medicationAdherenceNotes || "");
      setGeneralObservations(editVisit.generalObservations || "");
      setReferralStatus(editVisit.referralStatus || "No Referral");
      setReferralNotes(editVisit.referralNotes || "");
      setNextFollowUpDate(editVisit.nextFollowUpDate || "");
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editVisit, show, patients]);

  // Fetch AI Risk when patient is selected
  useEffect(() => {
    if (!selectedPatientId) {
      setAiRisk(null);
      return;
    }
    const fetchPatientAiRisk = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/risk-assessments/${selectedPatientId}`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          setAiRisk(res.data[0]);
        } else {
          setAiRisk(null);
        }
      } catch (e) {
        setAiRisk(null);
      }
    };
    fetchPatientAiRisk();
  }, [selectedPatientId]);

  const resetForm = () => {
    setSelectedPatientId("");
    setSelectedPatient(null);
    setVisitDate(todayStr);
    setReasonForVisit("");
    setCustomReason("");
    setSymptomsObserved("");
    setVitals({
      temperature: "",
      systolic: "",
      diastolic: "",
      pulse: "",
      spo2: "",
      weight: "",
      bloodSugar: "",
      hb: "",
    });
    setMedicationAdherence("Taking regularly");
    setMedicationAdherenceNotes("");
    setGeneralObservations("");
    setReferralStatus("No Referral");
    setReferralNotes("");
    setNextFollowUpDate("");
    setAiRisk(null);
  };

  const handlePatientSelectChange = (e) => {
    const pId = e.target.value;
    setSelectedPatientId(pId);
    if (!pId) {
      setSelectedPatient(null);
      return;
    }
    const foundP = patients.find((p) => (p._id || p.patientId) === pId || p.patientId === pId);
    setSelectedPatient(foundP || null);
  };

  const handleVitalChange = (e) => {
    setVitals({ ...vitals, [e.target.name]: e.target.value });
  };

  const addQuickSymptom = (symptom) => {
    if (symptom === "No Symptoms") {
      setSymptomsObserved("No Symptoms");
      return;
    }
    if (!symptomsObserved || symptomsObserved.trim() === "" || symptomsObserved === "No Symptoms") {
      setSymptomsObserved(symptom);
    } else {
      const list = symptomsObserved.split(",").map((s) => s.trim());
      if (!list.includes(symptom)) {
        setSymptomsObserved(`${symptomsObserved}, ${symptom}`);
      }
    }
  };

  const calculateQuickNextDate = (days) => {
    const baseDate = visitDate ? new Date(visitDate) : new Date();
    baseDate.setDate(baseDate.getDate() + days);
    setNextFollowUpDate(baseDate.toISOString().substring(0, 10));
  };

  // Validation
  const validateForm = () => {
    if (!selectedPatientId) {
      showToast("Please select a registered patient.", "error");
      return false;
    }
    if (!reasonForVisit) {
      showToast("Please select the reason for visit.", "error");
      return false;
    }
    if (reasonForVisit === "Other" && (!customReason || !customReason.trim())) {
      showToast("Please specify the custom reason for visit.", "error");
      return false;
    }

    // Validate Vitals Numerical Range Constraints
    if (vitals.weight !== "" && parseFloat(vitals.weight) <= 0) {
      showToast("Please enter a valid weight.", "error");
      return false;
    }
    if (vitals.spo2 !== "") {
      const val = parseFloat(vitals.spo2);
      if (isNaN(val) || val < 0 || val > 100) {
        showToast("SpO₂ must be between 0 and 100.", "error");
        return false;
      }
    }
    if (vitals.pulse !== "" && parseFloat(vitals.pulse) <= 0) {
      showToast("Please enter a valid pulse rate.", "error");
      return false;
    }
    if (vitals.systolic !== "" && parseFloat(vitals.systolic) <= 0) {
      showToast("Please enter a valid systolic BP.", "error");
      return false;
    }
    if (vitals.diastolic !== "" && parseFloat(vitals.diastolic) <= 0) {
      showToast("Please enter a valid diastolic BP.", "error");
      return false;
    }
    if (vitals.bloodSugar !== "" && parseFloat(vitals.bloodSugar) < 0) {
      showToast("Please enter a valid blood sugar value.", "error");
      return false;
    }
    if (vitals.hb !== "" && parseFloat(vitals.hb) < 0) {
      showToast("Please enter a valid hemoglobin value.", "error");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSaving(true);

      const pName = selectedPatient
        ? selectedPatient.patientName || selectedPatient.fullName || selectedPatient.name
        : "Patient";

      const payload = {
        patientId: selectedPatientId,
        patientName: pName,
        workerId: workerId,
        visitDate: visitDate || todayStr,
        reasonForVisit: reasonForVisit,
        customReason: reasonForVisit === "Other" ? customReason : "",
        symptomsObserved: symptomsObserved,
        clinicalMeasurements: {
          temperature: vitals.temperature || null,
          systolic: vitals.systolic || null,
          diastolic: vitals.diastolic || null,
          pulse: vitals.pulse || null,
          spo2: vitals.spo2 || null,
          weight: vitals.weight || null,
          bloodSugar: vitals.bloodSugar || null,
          hb: vitals.hb || null,
        },
        medicationAdherence: medicationAdherence,
        medicationAdherenceNotes: medicationAdherenceNotes,
        generalObservations: generalObservations,
        referralStatus: referralStatus,
        referralNotes: referralNotes,
        nextFollowUpDate: nextFollowUpDate || "",
      };

      if (editVisit) {
        const vId = editVisit.visitId || editVisit._id;
        await axios.put(`${API_BASE_URL}/home-visits/${vId}`, payload);
        showToast("Home visit updated successfully.", "success");
      } else {
        const token = localStorage.getItem("token");
        const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const result = await handleFormSave({
          category: "home_visits",
          onlineEndpoint: `${API_BASE_URL}/home-visits`,
          payload: payload,
          title: "Home Visit Record",
          patientName: pName,
          authHeaders: authConfig,
        });

        if (result.isOffline) {
          showToast("Saved locally. It will synchronize when connection is restored.", "warning");
        } else {
          showToast("Home visit recorded successfully.", "success");
        }
      }

      resetForm();
      onSaveSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      const serverMsg = err.response?.data?.detail || err.message;
      showToast(serverMsg || (editVisit ? "Unable to update home visit." : "Unable to save home visit. Please try again."), "error");
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  return (
    <div style={styles.backdropOverlay}>
      <div style={styles.modalCard} className="card-responsive">
        {/* Header */}
        <div style={styles.modalHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={styles.modalIconBadge}>
              <FiClipboard style={{ fontSize: "20px", color: "#FFFFFF" }} />
            </div>
            <div>
              <h2 style={styles.modalTitle}>{editVisit ? "Edit Home Visit" : "Record Home Visit"}</h2>
              <p style={styles.modalSubtitle}>Record field visit observations, measurements, and follow-up plan</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose} disabled={saving}>
            <FiX style={{ fontSize: "20px" }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.formContent}>
          {/* Section 1: Patient & Date */}
          <div style={styles.sectionCard}>
            <h3 style={styles.sectionHeader}><FiUser style={{ color: "#1976D2" }} /> Patient Information</h3>
            <div style={styles.rowGrid2}>
              <div>
                <label style={styles.label}>Select Registered Patient <span style={{ color: "#D32F2F" }}>*</span></label>
                <select
                  value={selectedPatientId}
                  onChange={handlePatientSelectChange}
                  style={styles.selectInput}
                  disabled={Boolean(editVisit)}
                >
                  <option value="">-- Select Registered Patient --</option>
                  {patients.map((p) => {
                    const id = p.patientId || p._id;
                    const name = p.patientName || p.fullName || p.name || "Patient";
                    const age = p.age || "N/A";
                    const village = p.village || "Sakibanda";
                    return (
                      <option key={id} value={id}>
                        {name} — {id} — {age} Yrs — {village}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label style={styles.label}>Visit Date <span style={{ color: "#D32F2F" }}>*</span></label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  style={styles.textInput}
                  required
                />
              </div>
            </div>

            {/* Patient Info Display Box */}
            {selectedPatient && (
              <div style={styles.patientInfoBox}>
                <div style={styles.pInfoRow}>
                  <div><strong>Name:</strong> {selectedPatient.patientName || selectedPatient.fullName || selectedPatient.name}</div>
                  <div><strong>Patient ID:</strong> {selectedPatient.patientId || selectedPatient._id}</div>
                  <div><strong>Age:</strong> {selectedPatient.age} Yrs</div>
                  <div><strong>Gender:</strong> {selectedPatient.gender || "Female"}</div>
                  <div><strong>Blood Group:</strong> {selectedPatient.bloodGroup || "O+"}</div>
                  <div><strong>Village:</strong> {selectedPatient.village || "N/A"}</div>
                  <div><strong>Phone:</strong> {selectedPatient.phone || selectedPatient.mobileNumber || "N/A"}</div>
                </div>
                <div style={{ ...styles.pInfoRow, marginTop: "8px", borderTop: "1px dashed #CBD5E1", paddingTop: "8px" }}>
                  <div><strong>Medical History:</strong> {selectedPatient.medicalHistory || "None"}</div>
                  <div><strong>Allergies:</strong> {selectedPatient.allergies || "No known allergies"}</div>
                </div>
              </div>
            )}

            {/* AI Risk Summary Card */}
            {aiRisk && (
              <div
                style={{
                  ...styles.aiRiskBanner,
                  backgroundColor: (aiRisk.riskLevel || "").toUpperCase() === "HIGH" ? "#FFEBEE" : "#F0FDF4",
                  borderColor: (aiRisk.riskLevel || "").toUpperCase() === "HIGH" ? "#FFCDD2" : "#BBF7D0",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <FiAlertTriangle
                    style={{
                      fontSize: "20px",
                      color: (aiRisk.riskLevel || "").toUpperCase() === "HIGH" ? "#D32F2F" : "#16A34A",
                    }}
                  />
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: "800", color: "#1E293B" }}>
                      Latest AI Health Risk:{" "}
                      <span
                        style={{
                          color: (aiRisk.riskLevel || "").toUpperCase() === "HIGH" ? "#D32F2F" : "#16A34A",
                        }}
                      >
                        {(aiRisk.riskLevel || "LOW").toUpperCase()} RISK ({(aiRisk.riskScore || 15)}%)
                      </span>
                    </div>
                    <div style={{ fontSize: "11.5px", color: "#64748B" }}>
                      Assessment Date: {aiRisk.createdAt?.substring(0, 10) || "Recent"}
                    </div>
                  </div>
                </div>

                {(aiRisk.riskLevel || "").toUpperCase() === "HIGH" && (
                  <div style={styles.highRiskTag}>
                    ⚠️ High-Risk Patient — Follow-up Required
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Reason & Symptoms */}
          <div style={styles.sectionCard}>
            <h3 style={styles.sectionHeader}><FiActivity style={{ color: "#1976D2" }} /> Reason & Symptoms</h3>

            <div style={styles.formGroup}>
              <label style={styles.label}>Reason for Visit <span style={{ color: "#D32F2F" }}>*</span></label>
              <select
                value={reasonForVisit}
                onChange={(e) => setReasonForVisit(e.target.value)}
                style={styles.selectInput}
                required
              >
                <option value="">-- Select Reason for Visit --</option>
                <option value="Routine Follow-up">Routine Follow-up</option>
                <option value="Medication Follow-up">Medication Follow-up</option>
                <option value="AI High-Risk Follow-up">AI High-Risk Follow-up</option>
                <option value="Maternal Health Follow-up">Maternal Health Follow-up</option>
                <option value="Child Health Follow-up">Child Health Follow-up</option>
                <option value="Post-Referral Follow-up">Post-Referral Follow-up</option>
                <option value="New Symptoms">New Symptoms</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {reasonForVisit === "Other" && (
              <div style={styles.formGroup}>
                <label style={styles.label}>Specify Reason <span style={{ color: "#D32F2F" }}>*</span></label>
                <input
                  type="text"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Enter specific reason for home visit..."
                  style={styles.textInput}
                  required
                />
              </div>
            )}

            <div style={styles.formGroup}>
              <label style={styles.label}>Symptoms Observed</label>
              <textarea
                value={symptomsObserved}
                onChange={(e) => setSymptomsObserved(e.target.value)}
                placeholder="Enter or quick-select observed symptoms..."
                rows={2}
                style={styles.textarea}
              />
              <div style={styles.quickButtonsRow}>
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748B" }}>Quick Select:</span>
                {[
                  "Fever",
                  "Cough",
                  "Headache",
                  "Dizziness",
                  "Abdominal Pain",
                  "Vomiting",
                  "Diarrhea",
                  "Weakness",
                  "Breathing Difficulty",
                  "No Symptoms",
                ].map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => addQuickSymptom(sym)}
                    style={styles.quickChipBtn}
                  >
                    + {sym}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Clinical Measurements */}
          <div style={styles.sectionCard}>
            <h3 style={styles.sectionHeader}><FiHeart style={{ color: "#D32F2F" }} /> Clinical Measurements</h3>
            <p style={styles.sectionNote}>Enter actual recorded vitals during home visit. Leave blank if not measured.</p>

            <div style={styles.vitalsGrid4}>
              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>Temperature (°F)</label>
                <input
                  type="number"
                  step="0.1"
                  name="temperature"
                  value={vitals.temperature}
                  onChange={handleVitalChange}
                  placeholder="e.g. 98.6"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>Systolic BP (mmHg)</label>
                <input
                  type="number"
                  name="systolic"
                  value={vitals.systolic}
                  onChange={handleVitalChange}
                  placeholder="e.g. 120"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>Diastolic BP (mmHg)</label>
                <input
                  type="number"
                  name="diastolic"
                  value={vitals.diastolic}
                  onChange={handleVitalChange}
                  placeholder="e.g. 80"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>Pulse Rate (bpm)</label>
                <input
                  type="number"
                  name="pulse"
                  value={vitals.pulse}
                  onChange={handleVitalChange}
                  placeholder="e.g. 72"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>SpO₂ (%)</label>
                <input
                  type="number"
                  name="spo2"
                  value={vitals.spo2}
                  onChange={handleVitalChange}
                  placeholder="e.g. 98"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  name="weight"
                  value={vitals.weight}
                  onChange={handleVitalChange}
                  placeholder="e.g. 60"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>Blood Sugar (mg/dL)</label>
                <input
                  type="number"
                  name="bloodSugar"
                  value={vitals.bloodSugar}
                  onChange={handleVitalChange}
                  placeholder="e.g. 95"
                  style={styles.textInput}
                />
              </div>

              <div style={styles.vitalField}>
                <label style={styles.vitalLabel}>Hemoglobin (g/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  name="hb"
                  value={vitals.hb}
                  onChange={handleVitalChange}
                  placeholder="e.g. 12.0"
                  style={styles.textInput}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Observations, Medication Adherence & Referral */}
          <div style={styles.sectionCard}>
            <h3 style={styles.sectionHeader}><FiClipboard style={{ color: "#1976D2" }} /> Clinical Observations & Adherence</h3>

            <div style={styles.rowGrid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Medication Adherence</label>
                <select
                  value={medicationAdherence}
                  onChange={(e) => setMedicationAdherence(e.target.value)}
                  style={styles.selectInput}
                >
                  <option value="Taking regularly">Taking regularly</option>
                  <option value="Occasionally missing doses">Occasionally missing doses</option>
                  <option value="Frequently missing doses">Frequently missing doses</option>
                  <option value="Not taking medication">Not taking medication</option>
                  <option value="Not applicable">Not applicable</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Referral Status</label>
                <select
                  value={referralStatus}
                  onChange={(e) => setReferralStatus(e.target.value)}
                  style={styles.selectInput}
                >
                  <option value="No Referral">No Referral</option>
                  <option value="Referral Pending">Referral Pending</option>
                  <option value="Referred to PHC">Referred to PHC</option>
                  <option value="Referred to CHC">Referred to CHC</option>
                  <option value="Referred to District Hospital">Referred to District Hospital</option>
                  <option value="Referral Completed">Referral Completed</option>
                </select>
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Medication Adherence Notes</label>
              <textarea
                value={medicationAdherenceNotes}
                onChange={(e) => setMedicationAdherenceNotes(e.target.value)}
                placeholder="Record reason for missed doses or other medication observations..."
                rows={2}
                style={styles.textarea}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>General Observations</label>
              <textarea
                value={generalObservations}
                onChange={(e) => setGeneralObservations(e.target.value)}
                placeholder="Enter observations from the home visit (e.g. Patient appears stable, reports improvement)..."
                rows={2}
                style={styles.textarea}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Referral Notes</label>
              <textarea
                value={referralNotes}
                onChange={(e) => setReferralNotes(e.target.value)}
                placeholder="Enter referral progress or clinical notes..."
                rows={2}
                style={styles.textarea}
              />
            </div>
          </div>

          {/* Section 5: Next Follow-up Date */}
          <div style={styles.sectionCard}>
            <h3 style={styles.sectionHeader}><FiCalendar style={{ color: "#1976D2" }} /> Next Follow-Up Schedule</h3>
            <div style={styles.formGroup}>
              <label style={styles.label}>Next Follow-up Date</label>
              <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                <input
                  type="date"
                  value={nextFollowUpDate}
                  onChange={(e) => setNextFollowUpDate(e.target.value)}
                  style={{ ...styles.textInput, maxWidth: "220px" }}
                />

                <span style={{ fontSize: "12px", color: "#64748B", fontWeight: "700" }}>Quick Calculate:</span>
                <button
                  type="button"
                  onClick={() => calculateQuickNextDate(7)}
                  style={styles.quickChipBtn}
                >
                  +7 Days
                </button>
                <button
                  type="button"
                  onClick={() => calculateQuickNextDate(14)}
                  style={styles.quickChipBtn}
                >
                  +14 Days
                </button>
                <button
                  type="button"
                  onClick={() => calculateQuickNextDate(30)}
                  style={styles.quickChipBtn}
                >
                  +30 Days
                </button>
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div style={styles.modalFooter}>
            <button
              type="button"
              onClick={onClose}
              style={styles.cancelBtn}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              style={styles.saveBtn}
              disabled={saving}
            >
              {saving ? (editVisit ? "Updating..." : "Saving...") : (editVisit ? "Update Home Visit" : "Save Home Visit")}
            </button>
          </div>
        </form>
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
    overflowY: "auto",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "850px",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    display: "flex",
    flexDirection: "column",
  },
  modalHeader: {
    padding: "20px 24px",
    borderBottom: "1px solid #E2E8F0",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  modalIconBadge: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0F172A",
    margin: 0,
  },
  modalSubtitle: {
    fontSize: "12.5px",
    color: "#64748B",
    margin: 0,
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#64748B",
    cursor: "pointer",
    padding: "6px",
    borderRadius: "8px",
  },
  formContent: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  sectionCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: "12px",
    padding: "18px",
    border: "1px solid #E2E8F0",
  },
  sectionHeader: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#1E293B",
    margin: "0 0 12px 0",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  sectionNote: {
    fontSize: "12px",
    color: "#64748B",
    marginTop: "-6px",
    marginBottom: "12px",
  },
  rowGrid2: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "14px",
  },
  formGroup: {
    marginBottom: "12px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: "700",
    color: "#334155",
    marginBottom: "6px",
  },
  selectInput: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    fontSize: "13.5px",
    backgroundColor: "#FFFFFF",
    color: "#1E293B",
    outline: "none",
  },
  textInput: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    fontSize: "13.5px",
    backgroundColor: "#FFFFFF",
    color: "#1E293B",
    outline: "none",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    fontSize: "13.5px",
    backgroundColor: "#FFFFFF",
    color: "#1E293B",
    outline: "none",
    resize: "vertical",
    boxSizing: "border-box",
  },
  patientInfoBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    padding: "12px 16px",
    border: "1px solid #E2E8F0",
    marginTop: "12px",
    fontSize: "12.5px",
    color: "#334155",
  },
  pInfoRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "14px",
  },
  aiRiskBanner: {
    marginTop: "12px",
    padding: "12px 16px",
    borderRadius: "10px",
    border: "1px solid",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
  },
  highRiskTag: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#D32F2F",
    backgroundColor: "#FFFFFF",
    padding: "4px 10px",
    borderRadius: "6px",
    border: "1px solid #FFCDD2",
  },
  quickButtonsRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    alignItems: "center",
    marginTop: "8px",
  },
  quickChipBtn: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #CBD5E1",
    borderRadius: "14px",
    padding: "4px 10px",
    fontSize: "11.5px",
    fontWeight: "600",
    color: "#475569",
    cursor: "pointer",
  },
  vitalsGrid4: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "12px",
  },
  vitalField: {
    display: "flex",
    flexDirection: "column",
  },
  vitalLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#475569",
    marginBottom: "4px",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    paddingTop: "12px",
    borderTop: "1px solid #E2E8F0",
  },
  cancelBtn: {
    backgroundColor: "#F1F5F9",
    color: "#475569",
    border: "1px solid #CBD5E1",
    borderRadius: "8px",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
  },
  saveBtn: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "10px 24px",
    fontSize: "14px",
    fontWeight: "800",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.25)",
  },
};

export default HomeVisitModal;
