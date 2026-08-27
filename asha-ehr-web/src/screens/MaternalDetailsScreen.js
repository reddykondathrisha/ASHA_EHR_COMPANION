import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { generatePatientPDF } from "../utils/pdfGenerator";
import {
  FiArrowLeft,
  FiEdit,
  FiTrash2,
  FiFileText,
  FiHeart,
  FiCalendar,
  FiCheckCircle,
  FiPlus,
  FiEye,
  FiActivity,
  FiX,
} from "react-icons/fi";
import Toast from "../components/reports/Toast";
import ConfirmModal from "../components/reports/ConfirmModal";
import MaternalVisitModal from "../components/maternal/MaternalVisitModal";

function MaternalDetailsScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mother, setMother] = useState(location.state || null);
  const [visits, setVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(true);

  const [toast, setToast] = useState({ message: "", type: "info" });
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Visit Modals
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [detailModal, setDetailModal] = useState({ isOpen: false, visit: null });

  const mId = mother?.maternalId || mother?.motherId || mother?._id;

  const fetchVisits = useCallback(async (id) => {
    if (!id) return;
    try {
      setLoadingVisits(true);
      const res = await axios.get(`${API_BASE_URL}/maternal-visits/maternal/${id}`);
      if (Array.isArray(res.data)) {
        setVisits(res.data);
      }
    } catch (err) {
      console.error("Error fetching maternal visits:", err);
    } finally {
      setLoadingVisits(false);
    }
  }, []);

  useEffect(() => {
    if (mId) {
      fetchVisits(mId);
    }
  }, [mId, fetchVisits]);

  if (!mother) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{ color: "#0D47A1" }}>No Maternal Record Found</h2>
          <button style={styles.backLinkBtn} onClick={() => navigate("/maternal")}>
            Go Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const deleteRecord = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/delete-maternal/${mother._id}`);
      setToast({ message: "Maternal Record Deleted Successfully", type: "success" });
      setTimeout(() => navigate("/maternal"), 1200);
    } catch (error) {
      console.error(error);
      setToast({ message: "Delete Failed", type: "error" });
    } finally {
      setConfirmDelete(false);
    }
  };

  const handleSaveVisit = async (visitData) => {
    try {
      if (selectedVisit) {
        const vId = selectedVisit.visitId || selectedVisit._id;
        await axios.put(`${API_BASE_URL}/maternal-visits/${vId}`, visitData);
        setToast({ message: "ANC Visit updated successfully!", type: "success" });
      } else {
        await axios.post(`${API_BASE_URL}/maternal-visits`, visitData);
        setToast({ message: "New ANC Visit recorded!", type: "success" });
      }

      setIsVisitModalOpen(false);
      setSelectedVisit(null);
      fetchVisits(mId);
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to save ANC visit.", type: "error" });
    }
  };

  const handleDeleteVisit = async (vId) => {
    if (window.confirm("Are you sure you want to delete this ANC visit record?")) {
      try {
        await axios.delete(`${API_BASE_URL}/maternal-visits/${vId}`);
        setToast({ message: "ANC visit record deleted.", type: "success" });
        fetchVisits(mId);
      } catch (err) {
        console.error(err);
        setToast({ message: "Failed to delete visit.", type: "error" });
      }
    }
  };

  const estMonth = Number(mother.pregnancyMonth) || 5;
  const currentWeek = Math.min(40, Math.max(1, estMonth * 4.3));
  const progressPercent = Math.round((currentWeek / 40) * 100);

  return (
    <div style={styles.container}>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />

      <ConfirmModal
        isOpen={confirmDelete}
        title="Delete Maternal Record"
        message={`Are you sure you want to delete maternal record for "${mother.motherName || mother.name}"?`}
        confirmText="Yes, Delete"
        onConfirm={deleteRecord}
        onClose={() => setConfirmDelete(false)}
      />

      <div style={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <button style={styles.backLinkBtn} onClick={() => navigate("/maternal")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Maternal Dashboard
          </button>
          <button
            style={styles.addVisitBtn}
            onClick={() => {
              setSelectedVisit(null);
              setIsVisitModalOpen(true);
            }}
          >
            <FiPlus style={{ marginRight: 6 }} /> Add ANC Visit
          </button>
        </div>

        {/* HEADER */}
        <div style={styles.header}>
          <div style={styles.avatar}>
            {mother.motherName ? mother.motherName[0].toUpperCase() : "M"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h1 style={styles.heading}>{mother.motherName || mother.name}</h1>
                <p style={styles.subhead}>
                  Record ID: <strong>#{mId}</strong> • Age: {mother.age || "N/A"} Yrs • Phone: {mother.mobile || mother.phone || "N/A"}
                </p>
              </div>
              <span
                style={{
                  ...styles.statusTag,
                  backgroundColor: mother.highRisk ? "#FFEBEE" : "#E8F5E9",
                  color: mother.highRisk ? "#D32F2F" : "#2E7D32",
                  border: `1px solid ${mother.highRisk ? "#FFCDD2" : "#C8E6C9"}`,
                }}
              >
                {mother.highRisk ? "⚠️ HIGH RISK PREGNANCY" : "Normal Pregnancy"}
              </span>
            </div>
          </div>
        </div>

        {/* Gestational Progress */}
        <div style={styles.progressCard}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "13px" }}>
            <span style={{ fontWeight: "700", color: "#C2185B" }}>
              <FiCalendar style={{ marginRight: 4 }} /> Pregnancy Stage: Week ~{Math.round(currentWeek)} of 40
            </span>
            <span style={{ fontWeight: "700", color: "#1976D2" }}>EDD: {mother.edd || "N/A"}</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressBar, width: `${progressPercent}%` }} />
          </div>
        </div>

        {/* Clinical Permanent Details Box */}
        <div style={styles.infoBox}>
          <div style={styles.infoGrid}>
            <div>
              <span style={styles.label}>Village:</span>
              <p style={styles.val}>{mother.village || "N/A"}</p>
            </div>
            <div>
              <span style={styles.label}>Blood Group:</span>
              <p style={{ ...styles.val, color: "#C2185B" }}>{mother.bloodGroup || "N/A"}</p>
            </div>
            <div>
              <span style={styles.label}>Last Menstrual Period (LMP):</span>
              <p style={styles.val}>{mother.lmp || "N/A"}</p>
            </div>
            <div>
              <span style={styles.label}>Expected Delivery (EDD):</span>
              <p style={styles.val}>{mother.edd || "N/A"}</p>
            </div>
            <div>
              <span style={styles.label}>Latest Hb & BP:</span>
              <p style={styles.val}>{mother.hemoglobin ? `${mother.hemoglobin} g/dL` : "N/A"} | {mother.bloodPressure || "N/A"}</p>
            </div>
            <div>
              <span style={styles.label}>IFA Supplements:</span>
              <p style={styles.val}>{mother.ironTablets ? "✅ Issued" : "❌ Pending"}</p>
            </div>
          </div>
        </div>

        {/* ANC MULTI-VISIT EHR TIMELINE */}
        <div style={styles.ancSection}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ margin: 0, color: "#880E4F", fontSize: "16px", display: "flex", alignItems: "center" }}>
              <FiHeart style={{ marginRight: 6, color: "#C2185B" }} /> ANC Visit History Timeline (Newest first)
            </h3>
            <button
              style={styles.addVisitBtn}
              onClick={() => {
                setSelectedVisit(null);
                setIsVisitModalOpen(true);
              }}
            >
              <FiPlus style={{ marginRight: 6 }} /> Add ANC Visit
            </button>
          </div>

          {loadingVisits ? (
            <div style={{ textAlign: "center", padding: "20px", color: "#880E4F" }}>
              Loading ANC Visit records...
            </div>
          ) : visits.length === 0 ? (
            <div style={styles.emptyBox}>
              <p style={{ color: "#78909C", margin: 0, fontSize: "13px" }}>
                No ANC visits recorded yet. Click "+ Add ANC Visit" to record the first checkup.
              </p>
            </div>
          ) : (
            <div style={styles.visitList}>
              {visits.map((v, idx) => {
                const isHighRisk = v.highRiskFlag;
                const vId = v.visitId || v._id;
                return (
                  <div
                    key={vId || idx}
                    style={{
                      ...styles.visitCard,
                      borderLeft: `4px solid ${isHighRisk ? "#D32F2F" : "#1976D2"}`,
                    }}
                  >
                    <div style={styles.visitHeader}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={styles.visitBadge}>ANC Visit #{visits.length - idx}</span>
                        <span style={{ fontSize: "12px", color: "#546E7A", fontWeight: "600" }}>
                          <FiCalendar style={{ marginRight: 4 }} /> {v.visitDate}
                        </span>
                        {isHighRisk && (
                          <span style={styles.highRiskTag}>⚠️ High Risk Flagged</span>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          style={styles.smallViewBtn}
                          onClick={() => setDetailModal({ isOpen: true, visit: v })}
                        >
                          <FiEye style={{ marginRight: 4 }} /> View
                        </button>
                        <button
                          style={styles.smallEditBtn}
                          onClick={() => {
                            setSelectedVisit(v);
                            setIsVisitModalOpen(true);
                          }}
                        >
                          <FiEdit style={{ marginRight: 4 }} /> Edit
                        </button>
                        <button
                          style={styles.smallDeleteBtn}
                          onClick={() => handleDeleteVisit(vId)}
                        >
                          <FiTrash2 style={{ marginRight: 4 }} /> Delete
                        </button>
                      </div>
                    </div>

                    <div style={styles.visitGrid}>
                      <div>
                        <span style={styles.vLabel}>Gestational Age</span>
                        <strong>{v.gestationalAge || "N/A"}</strong>
                      </div>
                      <div>
                        <span style={styles.vLabel}>Weight & BP</span>
                        <strong>{v.weight || "N/A"} kg | {v.bloodPressure || "N/A"}</strong>
                      </div>
                      <div>
                        <span style={styles.vLabel}>Lab Vitals</span>
                        <strong>Hb: {v.hemoglobin || "N/A"} | FHR: {v.fetalHeartRate || "N/A"}</strong>
                      </div>
                      <div>
                        <span style={styles.vLabel}>Supplements & TT</span>
                        <strong>IFA: {v.ironTabletsGiven || 0} | TT: {v.ttVaccine ? "Yes" : "No"}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Button Grid */}
        <div style={styles.btnGrid}>
          <button
            style={styles.editButton}
            onClick={() => navigate("/edit-maternal", { state: mother })}
          >
            <FiEdit style={{ marginRight: 6 }} /> Edit Record
          </button>

          <button
            style={styles.pdfButton}
            onClick={() =>
              generatePatientPDF({
                patientName: mother.motherName,
                age: mother.age,
                gender: "Female (Maternal)",
                village: mother.village,
                symptoms: `Pregnancy Month: ${mother.pregnancyMonth}, EDD: ${mother.edd}`,
                riskLevel: mother.highRisk ? "High" : "Low",
                vaccinationStatus: mother.ironTablets ? "IFA Issued" : "Pending",
                vaccineName: "TT Vaccination",
                dueDate: mother.edd,
              })
            }
          >
            <FiFileText style={{ marginRight: 6 }} /> Download PDF
          </button>

          <button style={styles.deleteButton} onClick={() => setConfirmDelete(true)}>
            <FiTrash2 style={{ marginRight: 6 }} /> Delete Record
          </button>
        </div>
      </div>

      {/* MATERNAL VISIT MODAL */}
      <MaternalVisitModal
        isOpen={isVisitModalOpen}
        mother={mother}
        initialVisit={selectedVisit}
        onClose={() => {
          setIsVisitModalOpen(false);
          setSelectedVisit(null);
        }}
        onSave={handleSaveVisit}
      />

      {/* VISIT DETAIL MODAL */}
      {detailModal.isOpen && detailModal.visit && (
        <div style={styles.backdrop} className="no-print">
          <div style={styles.detailCard}>
            <div style={styles.detailHeader}>
              <h3 style={{ margin: 0, color: "#880E4F" }}>
                ANC Visit Details - {detailModal.visit.visitId}
              </h3>
              <button
                onClick={() => setDetailModal({ isOpen: false, visit: null })}
                style={{ border: "none", background: "none", fontSize: "18px", cursor: "pointer" }}
              >
                <FiX />
              </button>
            </div>
            <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px", fontSize: "13px" }}>
              <div><strong>Visit Date:</strong> {detailModal.visit.visitDate}</div>
              <div><strong>Gestational Age:</strong> {detailModal.visit.gestationalAge}</div>
              <div><strong>Weight:</strong> {detailModal.visit.weight} kg</div>
              <div><strong>Blood Pressure:</strong> {detailModal.visit.bloodPressure}</div>
              <div><strong>Hemoglobin:</strong> {detailModal.visit.hemoglobin} g/dL</div>
              <div><strong>Blood Sugar:</strong> {detailModal.visit.bloodSugar || "N/A"}</div>
              <div><strong>Urine Protein:</strong> {detailModal.visit.urineProtein || "Nil"}</div>
              <div><strong>Fetal Heart Rate:</strong> {detailModal.visit.fetalHeartRate || "N/A"} bpm</div>
              <div><strong>IFA Tablets Issued:</strong> {detailModal.visit.ironTabletsGiven}</div>
              <div><strong>Calcium Tablets Issued:</strong> {detailModal.visit.calciumTabletsGiven}</div>
              <div><strong>TT Vaccine:</strong> {detailModal.visit.ttVaccine ? "Yes" : "No"}</div>
              <div><strong>High Risk Status:</strong> {detailModal.visit.highRiskFlag ? "⚠️ HIGH RISK" : "Normal"}</div>
              <div><strong>Doctor Advice:</strong> {detailModal.visit.doctorAdvice || "None"}</div>
              <div><strong>Next Follow-up Date:</strong> {detailModal.visit.followUpDate || "None"}</div>
              <div><strong>Notes:</strong> {detailModal.visit.notes || "None"}</div>
            </div>
            <div style={{ padding: "12px 20px", borderTop: "1px solid #ECEFF1", textAlign: "right" }}>
              <button
                onClick={() => setDetailModal({ isOpen: false, visit: null })}
                style={styles.smallViewBtn}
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
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F4F8FC",
    padding: "24px",
    fontFamily: "'Inter', sans-serif",
  },
  card: {
    backgroundColor: "white",
    padding: "36px",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "760px",
    boxShadow: "0px 8px 30px rgba(0,0,0,0.06)",
    border: "1px solid #ECEFF1",
  },
  backLinkBtn: {
    background: "transparent",
    border: "none",
    color: "#C2185B",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  addVisitBtn: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#E91E63",
    color: "#FFF",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    marginBottom: "20px",
  },
  avatar: {
    width: "54px",
    height: "54px",
    borderRadius: "50%",
    backgroundColor: "#FCE4EC",
    color: "#C2185B",
    fontSize: "24px",
    fontWeight: "800",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    color: "#0D47A1",
    margin: 0,
    fontSize: "26px",
    fontWeight: "700",
  },
  subhead: {
    color: "#546E7A",
    margin: "4px 0 0 0",
    fontSize: "13px",
  },
  statusTag: {
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "12px",
  },
  progressCard: {
    backgroundColor: "#F8FAFC",
    padding: "14px 18px",
    borderRadius: "10px",
    border: "1px solid #E2E8F0",
    marginBottom: "20px",
  },
  progressTrack: {
    height: "8px",
    backgroundColor: "#E2E8F0",
    borderRadius: "4px",
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#C2185B",
    borderRadius: "4px",
  },
  infoBox: {
    backgroundColor: "#F8FAFC",
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
    marginBottom: "24px",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
  },
  label: {
    fontSize: "12px",
    color: "#64748B",
    fontWeight: "600",
  },
  val: {
    margin: "2px 0 0 0",
    fontSize: "14px",
    color: "#1E293B",
    fontWeight: "600",
  },
  ancSection: {
    marginBottom: "24px",
  },
  emptyBox: {
    textAlign: "center",
    padding: "24px",
    backgroundColor: "#F8FAFC",
    borderRadius: "8px",
    border: "1px dashed #CFD8DC",
  },
  visitList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  visitCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    padding: "14px 16px",
    border: "1px solid #E2E8F0",
    boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
  },
  visitHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
    borderBottom: "1px solid #F1F5F9",
    paddingBottom: "6px",
  },
  visitBadge: {
    fontSize: "12px",
    fontWeight: "800",
    backgroundColor: "#FCE4EC",
    color: "#880E4F",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  highRiskTag: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#D32F2F",
    backgroundColor: "#FFEBEE",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  visitGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "10px",
    fontSize: "12px",
  },
  vLabel: {
    color: "#78909C",
    display: "block",
    fontSize: "11px",
  },
  smallViewBtn: {
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFF",
    color: "#1976D2",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  smallEditBtn: {
    padding: "4px 8px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#FCE4EC",
    color: "#880E4F",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  smallDeleteBtn: {
    padding: "4px 8px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  btnGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "12px",
  },
  editButton: {
    padding: "12px",
    backgroundColor: "#EF6C00",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  pdfButton: {
    padding: "12px",
    backgroundColor: "#1976D2",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButton: {
    padding: "12px",
    backgroundColor: "#D32F2F",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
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
  detailCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "500px",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
    overflow: "hidden",
  },
  detailHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    borderBottom: "1px solid #ECEFF1",
    backgroundColor: "#FCE4EC",
  },
};

export default MaternalDetailsScreen;