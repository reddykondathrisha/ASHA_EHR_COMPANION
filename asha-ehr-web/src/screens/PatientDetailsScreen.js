import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiEdit,
  FiTrash2,
  FiPlus,
  FiCalendar,
  FiActivity,
  FiMapPin,
  FiPhone,
  FiCreditCard,
  FiEye,
  FiX,
} from "react-icons/fi";
import Toast from "../components/ui/Toast";
import ConsultationModal from "../components/patients/ConsultationModal";

function PatientDetailsScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const patientIdFromQuery = searchParams.get("id") || searchParams.get("patientId");

  const [patient, setPatient] = useState(location.state?.patient || null);
  const [loading, setLoading] = useState(!location.state?.patient);
  const [consultations, setConsultations] = useState([]);
  const [loadingConsultations, setLoadingConsultations] = useState(true);
  const [immunizationHistory, setImmunizationHistory] = useState([]);
  const [loadingImmunizations, setLoadingImmunizations] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "info" });

  // Modal State
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [detailViewModal, setDetailViewModal] = useState({ isOpen: false, consultation: null });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  const fetchPatientDetails = useCallback(async (id) => {
    try {
      setLoading(true);
      const authConfig = getAuthHeaders();
      const response = await axios.get(`${API_BASE_URL}/patients/${id}`, authConfig);
      if (response.data) {
        setPatient(response.data);
      }
    } catch (err) {
      console.error("Error fetching patient details:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchConsultations = useCallback(async (pId) => {
    try {
      setLoadingConsultations(true);
      const response = await axios.get(`${API_BASE_URL}/consultations/patient/${pId}`);
      if (Array.isArray(response.data)) {
        setConsultations(response.data);
      }
    } catch (err) {
      console.error("Error fetching patient consultations:", err);
    } finally {
      setLoadingConsultations(false);
    }
  }, []);

  const fetchImmunizations = useCallback(async (pId) => {
    try {
      setLoadingImmunizations(true);
      const authConfig = getAuthHeaders();
      const response = await axios.get(`${API_BASE_URL}/vaccinations/patient/${pId}`, authConfig);
      if (Array.isArray(response.data)) {
        setImmunizationHistory(response.data);
      }
    } catch (err) {
      console.error("Error fetching patient immunization history:", err);
    } finally {
      setLoadingImmunizations(false);
    }
  }, []);

  useEffect(() => {
    const pId = patientIdFromQuery || (patient?.patientId || patient?._id);
    if (patientIdFromQuery && !patient) {
      fetchPatientDetails(patientIdFromQuery);
    }
    if (pId) {
      fetchConsultations(pId);
      fetchImmunizations(pId);
    }
  }, [patientIdFromQuery, patient, fetchPatientDetails, fetchConsultations, fetchImmunizations]);

  const handleDelete = async () => {
    if (!patient) return;
    const pId = patient.patientId || patient._id;
    const pName = patient.fullName || patient.patientName || patient.name;
    if (window.confirm(`Are you sure you want to delete patient record for ${pName || pId}?`)) {
      try {
        const authConfig = getAuthHeaders();
        await axios.delete(`${API_BASE_URL}/patients/${pId}`, authConfig);
        setToast({ message: "Patient deleted successfully.", type: "success" });
        setTimeout(() => navigate("/patients"), 1000);
      } catch (err) {
        setToast({ message: "Failed to delete patient.", type: "error" });
      }
    }
  };

  const handleSaveConsultation = async (consultationData) => {
    try {
      if (selectedConsultation) {
        const cId = selectedConsultation.consultationId || selectedConsultation._id;
        await axios.put(`${API_BASE_URL}/consultations/${cId}`, consultationData);
        setToast({ message: "Consultation updated successfully!", type: "success" });
      } else {
        await axios.post(`${API_BASE_URL}/consultations`, consultationData);
        setToast({ message: "New consultation added to medical timeline!", type: "success" });
      }

      setIsConsultationModalOpen(false);
      setSelectedConsultation(null);
      const pId = patient.patientId || patient._id;
      fetchConsultations(pId);
    } catch (err) {
      console.error(err);
      setToast({ message: "Error saving consultation. Please try again.", type: "error" });
    }
  };

  const handleDeleteConsultation = async (cId) => {
    if (window.confirm("Are you sure you want to delete this consultation record?")) {
      try {
        await axios.delete(`${API_BASE_URL}/consultations/${cId}`);
        setToast({ message: "Consultation deleted from timeline.", type: "success" });
        const pId = patient.patientId || patient._id;
        fetchConsultations(pId);
      } catch (err) {
        console.error(err);
        setToast({ message: "Failed to delete consultation.", type: "error" });
      }
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center", color: "#1976D2" }}>
        <h3>Loading Patient EHR Profile...</h3>
      </div>
    );
  }

  if (!patient) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h3>Patient Record Not Found</h3>
        <button
          onClick={() => navigate("/patients")}
          style={{ padding: "10px 18px", borderRadius: "8px", backgroundColor: "#1976D2", color: "#FFF", border: "none", cursor: "pointer" }}
        >
          Return to Patients Directory
        </button>
      </div>
    );
  }

  const pName = patient.fullName || patient.patientName || patient.name || "Patient";
  const pId = patient.patientId || patient._id;

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "High Risk":
        return { bg: "#FFEBEE", color: "#D32F2F", border: "#FFCDD2", label: "High Risk (Red)" };
      case "Follow-up Visit":
        return { bg: "#FFF3E0", color: "#E65100", border: "#FFE0B2", label: "Follow-up Visit (Orange)" };
      case "Recovered":
        return { bg: "#E8F5E9", color: "#2E7D32", border: "#C8E6C9", label: "Recovered (Green)" };
      default:
        return { bg: "#E3F2FD", color: "#1565C0", border: "#BBDEFB", label: "Routine Visit (Blue)" };
    }
  };

  return (
    <div style={styles.container} className="page-container-responsive">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />

      {/* TOP BAR */}
      <div style={styles.header} className="responsive-header">
        <button style={styles.backBtn} onClick={() => navigate("/patients")}>
          <FiArrowLeft style={{ marginRight: 6 }} /> Back to Directory
        </button>

        <div style={styles.btnGroup} className="mobile-stack">
          <button
            style={styles.addConsultationBtn}
            onClick={() => {
              setSelectedConsultation(null);
              setIsConsultationModalOpen(true);
            }}
          >
            <FiPlus style={{ marginRight: 6 }} /> Add New Consultation
          </button>
          <button
            style={styles.editBtn}
            onClick={() => navigate(`/edit-patient?id=${pId}`, { state: { patient } })}
          >
            <FiEdit style={{ marginRight: 6 }} /> Edit Patient
          </button>
          <button style={styles.deleteBtn} onClick={handleDelete}>
            <FiTrash2 style={{ marginRight: 6 }} /> Delete
          </button>
        </div>
      </div>

      {/* PERMANENT PATIENT PROFILE HEADER CARD */}
      <div style={styles.profileCard} className="card-responsive">
        <div style={styles.profileHeader} className="responsive-header">
          <div style={styles.avatar}>
            {patient.photoUrl ? (
              <img src={patient.photoUrl} alt={pName} style={styles.avatarImg} />
            ) : (
              pName.charAt(0)
            )}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <span style={styles.patientIdBadge}>PATIENT EHR RECORD • {pId}</span>
                <h2 style={styles.patientName}>{pName}</h2>
                <div style={styles.patientSub}>
                  {patient.age} Yrs • {patient.gender} • Blood Group: <strong style={{ color: "#D32F2F" }}>{patient.bloodGroup || "O+"}</strong> • Phone: {patient.phone || patient.mobileNumber || "N/A"}
                </div>
              </div>
              <span style={styles.subCenterTag}>
                <FiMapPin style={{ marginRight: 4 }} /> {patient.village || "Village"}, {patient.phc || "PHC"}, {patient.district || "District"}
              </span>
            </div>
          </div>
        </div>

        {/* PERMANENT DEMOGRAPHICS GRID */}
        <div style={styles.demographicsGrid}>
          <div style={styles.demoItem}>
            <span style={styles.demoLabel}><FiCreditCard style={{ marginRight: 4 }} /> Aadhaar Number</span>
            <strong>{patient.aadhaar || patient.aadhaarNumber || "N/A"}</strong>
          </div>
          <div style={styles.demoItem}>
            <span style={styles.demoLabel}><FiCalendar style={{ marginRight: 4 }} /> Date of Birth</span>
            <strong>{patient.dob || patient.dateOfBirth || "N/A"}</strong>
          </div>
          <div style={styles.demoItem}>
            <span style={styles.demoLabel}><FiPhone style={{ marginRight: 4 }} /> Phone Number</span>
            <strong>{patient.phone || patient.mobileNumber || "N/A"}</strong>
          </div>
          <div style={styles.demoItem}>
            <span style={styles.demoLabel}><FiMapPin style={{ marginRight: 4 }} /> Permanent Address</span>
            <strong>{patient.address || "N/A"}</strong>
          </div>
          <div style={styles.demoItem}>
            <span style={styles.demoLabel}><FiMapPin style={{ marginRight: 4 }} /> PHC & District</span>
            <strong>{patient.phc || "PHC"} ({patient.district || "District"})</strong>
          </div>
        </div>
      </div>

      {/* IMMUNIZATION HISTORY SECTION */}
      <div style={{ ...styles.timelineSection, marginBottom: "20px" }}>
        <div style={styles.timelineHeader}>
          <div>
            <h3 style={{ ...styles.timelineTitle, color: "#2E7D32" }}>
              💉 Immunization History
            </h3>
            <p style={styles.timelineSub}>Vaccination records & schedule status for patient</p>
          </div>
        </div>

        {loadingImmunizations ? (
          <div style={{ padding: "20px", textAlign: "center", color: "#2E7D32" }}>
            Loading immunization history...
          </div>
        ) : immunizationHistory.length === 0 ? (
          <div style={{ ...styles.emptyTimeline, backgroundColor: "#F1F8E9", border: "1px dashed #A5D6A7" }}>
            <div style={{ fontSize: "28px", marginBottom: "6px" }}>💉</div>
            <h4 style={{ fontSize: "15px", fontWeight: "700", color: "#2E7D32", margin: 0 }}>
              No Immunization Records Found
            </h4>
            <p style={{ color: "#558B2F", fontSize: "13px", margin: "4px 0 0 0" }}>
              No vaccination records have been registered for this patient yet.
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px", fontSize: "13px" }}>
              <thead>
                <tr style={{ backgroundColor: "#E8F5E9", color: "#1B5E20", textAlign: "left" }}>
                  <th style={{ padding: "10px 12px", borderBottom: "2px solid #C8E6C9" }}>Vaccine Name</th>
                  <th style={{ padding: "10px 12px", borderBottom: "2px solid #C8E6C9" }}>Dose / Stage</th>
                  <th style={{ padding: "10px 12px", borderBottom: "2px solid #C8E6C9" }}>Date</th>
                  <th style={{ padding: "10px 12px", borderBottom: "2px solid #C8E6C9" }}>Status</th>
                  <th style={{ padding: "10px 12px", borderBottom: "2px solid #C8E6C9" }}>Administered By / Center</th>
                </tr>
              </thead>
              <tbody>
                {immunizationHistory.map((v, idx) => {
                  const st = (v.status || v.vaccinationStatus || "Pending").trim();
                  const isComp = st.toLowerCase().includes("completed") || st.toLowerCase().includes("given");
                  const isOver = st.toLowerCase().includes("overdue");
                  return (
                    <tr key={v._id || v.vaccinationId || idx} style={{ borderBottom: "1px solid #E0E0E0", backgroundColor: idx % 2 === 0 ? "#FFFFFF" : "#F9FBE7" }}>
                      <td style={{ padding: "10px 12px", fontWeight: "700", color: "#2E7D32" }}>
                        {v.vaccineName || v.vaccine_name || v.vaccine || "Vaccine"}
                      </td>
                      <td style={{ padding: "10px 12px", color: "#37474F" }}>
                        {v.vaccineStage || v.doseNumber || v.dose || "Stage"}
                      </td>
                      <td style={{ padding: "10px 12px", color: "#37474F" }}>
                        {v.administeredDate || v.vaccinationDate || v.scheduledDate || v.dueDate || "N/A"}
                      </td>
                      <td style={{ padding: "10px 12px" }}>
                        <span style={{
                          padding: "4px 10px",
                          borderRadius: "12px",
                          fontSize: "12px",
                          fontWeight: "700",
                          backgroundColor: isComp ? "#E8F5E9" : isOver ? "#FFEBEE" : "#FFF3E0",
                          color: isComp ? "#2E7D32" : isOver ? "#C62828" : "#EF6C00"
                        }}>
                          {isComp ? "Completed" : isOver ? "Overdue" : "Pending"}
                        </span>
                      </td>
                      <td style={{ padding: "10px 12px", color: "#546E7A" }}>
                        {v.administeredBy || v.healthCenter || "ASHA Worker"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MEDICAL EHR TIMELINE SECTION */}
      <div style={styles.timelineSection}>
        <div style={styles.timelineHeader}>
          <div>
            <h3 style={styles.timelineTitle}>
              <FiActivity style={{ marginRight: 8, color: "#1976D2" }} /> Medical Consultation EHR Timeline
            </h3>
            <p style={styles.timelineSub}>Complete visit history (Newest visit first)</p>
          </div>
        </div>

        {loadingConsultations ? (
          <div style={{ padding: "30px", textAlign: "center", color: "#1976D2" }}>
            Loading timeline records...
          </div>
        ) : consultations.length === 0 ? (
          <div style={styles.emptyTimeline}>
            <div style={{ fontSize: "36px", marginBottom: "8px" }}>📋</div>
            <h4 style={{ fontSize: "16px", fontWeight: "800", color: "#37474F", margin: "0 0 6px 0" }}>
              No Consultation Records Yet
            </h4>
            <p style={{ color: "#546E7A", fontSize: "13px", margin: "0 0 4px 0" }}>
              This patient has no consultation history.
            </p>
            <p style={{ color: "#78909C", fontSize: "13px", margin: 0 }}>
              Click the button above to record the first consultation.
            </p>
          </div>
        ) : (
          <div style={styles.timelineList}>
            {consultations.map((c, index) => {
              const badge = getStatusBadgeStyle(c.status);
              const cId = c.consultationId || c._id;
              return (
                <div key={cId || index} style={styles.timelineCard}>
                  {/* Timeline Dot & Line */}
                  <div style={{ ...styles.timelineDot, backgroundColor: badge.color }} />

                  {/* Card Header */}
                  <div style={styles.cardHeader}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span style={{ ...styles.statusBadge, backgroundColor: badge.bg, color: badge.color, border: `1px solid ${badge.border}` }}>
                        {badge.label}
                      </span>
                      <span style={styles.visitNumberTag}>Visit #{c.visitNumber || (consultations.length - index)}</span>
                      <span style={styles.visitDateText}>
                        <FiCalendar style={{ marginRight: 4 }} /> {c.consultationDate || c.createdAt?.substring(0, 10) || "N/A"}
                      </span>
                    </div>

                    <div style={styles.cardActions}>
                      <button
                        style={styles.actionViewBtn}
                        onClick={() => setDetailViewModal({ isOpen: true, consultation: c })}
                      >
                        <FiEye style={{ marginRight: 4 }} /> View Details
                      </button>
                      <button
                        style={styles.actionEditBtn}
                        onClick={() => {
                          setSelectedConsultation(c);
                          setIsConsultationModalOpen(true);
                        }}
                      >
                        <FiEdit style={{ marginRight: 4 }} /> Edit
                      </button>
                      <button
                        style={styles.actionDeleteBtn}
                        onClick={() => handleDeleteConsultation(cId)}
                      >
                        <FiTrash2 style={{ marginRight: 4 }} /> Delete
                      </button>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div style={styles.cardBodyGrid}>
                    <div style={styles.cardBodyItem}>
                      <span style={styles.cardItemLabel}>🩺 Disease / Diagnosis</span>
                      <strong style={{ color: "#0D47A1", fontSize: "15px" }}>
                        {c.disease || c.diagnosis || "General Checkup"}
                      </strong>
                      {c.chiefComplaint && (
                        <div style={{ fontSize: "12px", color: "#546E7A", marginTop: "2px" }}>
                          Complaint: {c.chiefComplaint}
                        </div>
                      )}
                    </div>

                    <div style={styles.cardBodyItem}>
                      <span style={styles.cardItemLabel}>💊 Prescribed Medicines</span>
                      <strong>{c.medications || "None prescribed"}</strong>
                    </div>

                    <div style={styles.cardBodyItem}>
                      <span style={styles.cardItemLabel}>🩸 Vitals & BP</span>
                      <div>
                        BP: <strong>{c.bloodPressure || "N/A"}</strong> | Temp: <strong>{c.temperature || "N/A"}</strong>
                      </div>
                      <div style={{ fontSize: "12px", color: "#546E7A", marginTop: "2px" }}>
                        Pulse: {c.pulseRate || "N/A"} | SpO2: {c.oxygenSaturation || "N/A"} | Wt: {c.weight || "N/A"}
                      </div>
                    </div>

                    <div style={styles.cardBodyItem}>
                      <span style={styles.cardItemLabel}>📅 Follow-up Date & Worker</span>
                      <div>
                        Follow-up: <strong style={{ color: c.followUpDate ? "#E65100" : "#546E7A" }}>{c.followUpDate || "None"}</strong>
                      </div>
                      <div style={{ fontSize: "12px", color: "#546E7A", marginTop: "2px" }}>
                        👨‍⚕️ Worker: <strong>{c.workerName || c.workerId || "ASH-1001"}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CONSULTATION FORM MODAL */}
      <ConsultationModal
        isOpen={isConsultationModalOpen}
        patient={patient}
        initialConsultation={selectedConsultation}
        onClose={() => {
          setIsConsultationModalOpen(false);
          setSelectedConsultation(null);
        }}
        onSave={handleSaveConsultation}
      />

      {/* DETAIL VIEW MODAL */}
      {detailViewModal.isOpen && detailViewModal.consultation && (
        <div style={styles.backdrop} className="no-print">
          <div style={styles.detailModal}>
            <div style={styles.detailHeader}>
              <h3 style={{ margin: 0, color: "#0D47A1" }}>
                Consultation Details - {detailViewModal.consultation.consultationId}
              </h3>
              <button
                onClick={() => setDetailViewModal({ isOpen: false, consultation: null })}
                style={{ border: "none", background: "none", fontSize: "18px", cursor: "pointer" }}
              >
                <FiX />
              </button>
            </div>
            <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div><strong>Date:</strong> {detailViewModal.consultation.consultationDate}</div>
              <div><strong>Category:</strong> {detailViewModal.consultation.status}</div>
              <div><strong>Disease / Diagnosis:</strong> {detailViewModal.consultation.disease || detailViewModal.consultation.diagnosis}</div>
              <div><strong>Chief Complaint:</strong> {detailViewModal.consultation.chiefComplaint || "N/A"}</div>
              <div><strong>Symptoms:</strong> {detailViewModal.consultation.symptoms || "N/A"}</div>
              <div><strong>Prescribed Medications:</strong> {detailViewModal.consultation.medications || "N/A"}</div>
              <div><strong>Doctor's Advice / Treatment:</strong> {detailViewModal.consultation.doctorAdvice || detailViewModal.consultation.treatment || "N/A"}</div>
              <div><strong>Blood Pressure:</strong> {detailViewModal.consultation.bloodPressure || "N/A"}</div>
              <div><strong>Temperature:</strong> {detailViewModal.consultation.temperature || "N/A"}</div>
              <div><strong>Follow-up Date:</strong> {detailViewModal.consultation.followUpDate || "None"}</div>
              <div><strong>Worker:</strong> {detailViewModal.consultation.workerName || detailViewModal.consultation.workerId}</div>
              <div><strong>Notes:</strong> {detailViewModal.consultation.notes || "None"}</div>
            </div>
            <div style={{ padding: "12px 20px", borderTop: "1px solid #ECEFF1", textAlign: "right" }}>
              <button
                onClick={() => setDetailViewModal({ isOpen: false, consultation: null })}
                style={styles.actionViewBtn}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "32px",
    backgroundColor: "#F4F8FC",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  backBtn: {
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  btnGroup: {
    display: "flex",
    gap: "10px",
  },
  addConsultationBtn: {
    padding: "9px 18px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  editBtn: {
    padding: "9px 16px",
    borderRadius: "8px",
    border: "1px solid #1976D2",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  deleteBtn: {
    padding: "9px 16px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
  },
  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    borderBottom: "1px solid #ECEFF1",
    paddingBottom: "16px",
    marginBottom: "16px",
  },
  avatar: {
    width: "70px",
    height: "70px",
    borderRadius: "50%",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  patientIdBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#1976D2",
    letterSpacing: "0.5px",
  },
  patientName: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "2px 0",
  },
  patientSub: {
    fontSize: "13px",
    color: "#546E7A",
  },
  subCenterTag: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    fontWeight: "700",
    fontSize: "12px",
    padding: "6px 12px",
    borderRadius: "20px",
    display: "flex",
    alignItems: "center",
  },
  demographicsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
  },
  demoItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    fontSize: "13px",
  },
  demoLabel: {
    color: "#78909C",
    fontSize: "11px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
  },
  timelineSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
  },
  timelineHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    borderBottom: "1px solid #ECEFF1",
    paddingBottom: "12px",
  },
  timelineTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    display: "flex",
    alignItems: "center",
  },
  timelineSub: {
    fontSize: "12px",
    color: "#78909C",
    margin: 0,
  },
  emptyTimeline: {
    textAlign: "center",
    padding: "40px 20px",
    backgroundColor: "#F8FAFC",
    borderRadius: "12px",
    border: "2px dashed #CFD8DC",
  },
  timelineList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    position: "relative",
    paddingLeft: "16px",
    borderLeft: "2px solid #E0E0E0",
  },
  timelineCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    border: "1px solid #E0E0E0",
    padding: "18px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
    position: "relative",
  },
  timelineDot: {
    position: "absolute",
    left: "-25px",
    top: "22px",
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    border: "2px solid #FFFFFF",
    boxShadow: "0 0 0 2px #E0E0E0",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    borderBottom: "1px solid #F5F5F5",
    paddingBottom: "8px",
  },
  statusBadge: {
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "12px",
  },
  visitNumberTag: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#546E7A",
    backgroundColor: "#ECEFF1",
    padding: "3px 8px",
    borderRadius: "6px",
  },
  visitDateText: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#78909C",
    display: "flex",
    alignItems: "center",
  },
  cardActions: {
    display: "flex",
    gap: "8px",
  },
  actionViewBtn: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFF",
    color: "#1976D2",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  actionEditBtn: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  actionDeleteBtn: {
    padding: "5px 10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  cardBodyGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
  },
  cardBodyItem: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },
  cardItemLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#78909C",
  },
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1300,
    padding: "16px",
  },
  detailModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "520px",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
    overflow: "hidden",
  },
  detailHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    borderBottom: "1px solid #ECEFF1",
    backgroundColor: "#F4F8FC",
  },
};

export default PatientDetailsScreen;
