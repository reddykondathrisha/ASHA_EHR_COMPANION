import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiEdit3,
  FiTrash2,
  FiUser,
  FiShield,
  FiTrendingUp,
  FiPlus,
  FiEye,
  FiCalendar,
  FiX,
  FiSmile,
} from "react-icons/fi";
import VaccinationTracker from "../components/child/VaccinationTracker";
import ChildGrowthChart from "../components/child/ChildGrowthChart";
import ConfirmModal from "../components/reports/ConfirmModal";
import Toast from "../components/reports/Toast";
import ChildVisitModal from "../components/child/ChildVisitModal";

function ChildDetailsScreen() {
  const location = useLocation();
  const navigate = useNavigate();

  const child = location.state;
  const [activeTab, setActiveTab] = useState("overview");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const [visits, setVisits] = useState([]);
  const [loadingVisits, setLoadingVisits] = useState(true);

  // Visit Modals
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [detailModal, setDetailModal] = useState({ isOpen: false, visit: null });

  const cId = child?.childId || child?._id;

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const fetchVisits = useCallback(async (id) => {
    if (!id) return;
    try {
      setLoadingVisits(true);
      const res = await axios.get(`${API_BASE_URL}/child-visits/child/${id}`);
      if (Array.isArray(res.data)) {
        setVisits(res.data);
      }
    } catch (err) {
      console.error("Error fetching child visits:", err);
    } finally {
      setLoadingVisits(false);
    }
  }, []);

  useEffect(() => {
    if (cId) {
      fetchVisits(cId);
    }
  }, [cId, fetchVisits]);

  if (!child) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={{ color: "#D32F2F" }}>No Child Record Found</h2>
          <button style={styles.backBtn} onClick={() => navigate("/children")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const weight = Number(child.currentWeight || child.weight || 0);
  const height = Number(child.height || 0);
  const bmi = height > 0 && weight > 0 ? (weight / Math.pow(height / 100, 2)).toFixed(1) : "N/A";

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/delete-child/${child._id}`);
      showToast("Child Record Deleted Successfully", "success");
      setTimeout(() => navigate("/children"), 1000);
    } catch (error) {
      console.error(error);
      showToast("Delete Failed", "error");
    }
  };

  const handleSaveVisit = async (visitData) => {
    try {
      if (selectedVisit) {
        const vId = selectedVisit.visitId || selectedVisit._id;
        await axios.put(`${API_BASE_URL}/child-visits/${vId}`, visitData);
        showToast("Child growth visit updated successfully!", "success");
      } else {
        await axios.post(`${API_BASE_URL}/child-visits`, visitData);
        showToast("New growth checkup visit recorded!", "success");
      }

      setIsVisitModalOpen(false);
      setSelectedVisit(null);
      fetchVisits(cId);
    } catch (err) {
      console.error(err);
      showToast("Failed to save child visit.", "error");
    }
  };

  const handleDeleteVisit = async (vId) => {
    if (window.confirm("Are you sure you want to delete this growth visit record?")) {
      try {
        await axios.delete(`${API_BASE_URL}/child-visits/${vId}`);
        showToast("Growth visit record deleted.", "success");
        fetchVisits(cId);
      } catch (err) {
        console.error(err);
        showToast("Failed to delete visit.", "error");
      }
    }
  };

  return (
    <div style={styles.container}>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <button style={styles.backBtn} onClick={() => navigate("/children")}>
              <FiArrowLeft style={{ marginRight: 6 }} /> Back to Children List
            </button>
            <div style={styles.titleGroup}>
              <span style={styles.avatar}>👶</span>
              <div>
                <h1 style={styles.childName}>{child.childName}</h1>
                <p style={styles.subtext}>
                  Child ID: <strong>#{cId}</strong> • Mother: <strong>{child.motherName || child.parentName || "N/A"}</strong> • Village:{" "}
                  <strong>{child.village || "N/A"}</strong>
                </p>
              </div>
            </div>
          </div>

          <div style={styles.actions}>
            <button
              style={styles.addVisitBtn}
              onClick={() => {
                setSelectedVisit(null);
                setIsVisitModalOpen(true);
              }}
            >
              <FiPlus style={{ marginRight: 6 }} /> Add Growth Visit
            </button>
            <button
              style={styles.editBtn}
              onClick={() => navigate("/edit-child", { state: child })}
            >
              <FiEdit3 style={{ marginRight: 6 }} /> Edit Record
            </button>
            <button style={styles.deleteBtn} onClick={() => setDeleteModalOpen(true)}>
              <FiTrash2 style={{ marginRight: 6 }} /> Delete Record
            </button>
          </div>
        </div>

        {/* Highlights Bar */}
        <div style={styles.highlightsBar}>
          <div style={styles.hItem}>
            <span style={styles.hLabel}>Age</span>
            <span style={styles.hVal}>{child.ageMonths} Months</span>
          </div>
          <div style={styles.hItem}>
            <span style={styles.hLabel}>Gender</span>
            <span style={styles.hVal}>{child.gender || "N/A"}</span>
          </div>
          <div style={styles.hItem}>
            <span style={styles.hLabel}>Weight</span>
            <span style={styles.hVal}>{weight ? `${weight} kg` : "-"}</span>
          </div>
          <div style={styles.hItem}>
            <span style={styles.hLabel}>Height</span>
            <span style={styles.hVal}>{height ? `${height} cm` : "-"}</span>
          </div>
          <div style={styles.hItem}>
            <span style={styles.hLabel}>BMI</span>
            <span style={styles.hVal}>{bmi}</span>
          </div>
          <div style={styles.hItem}>
            <span style={styles.hLabel}>Nutrition Status</span>
            <span style={styles.badge}>{child.nutritionStatus || "Normal"}</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={styles.tabBar}>
          <button
            style={{
              ...styles.tabBtn,
              borderBottom: activeTab === "overview" ? "3px solid #1976D2" : "none",
              color: activeTab === "overview" ? "#1976D2" : "#546E7A",
              fontWeight: activeTab === "overview" ? "700" : "600",
            }}
            onClick={() => setActiveTab("overview")}
          >
            <FiUser style={{ marginRight: 6 }} /> Growth Timeline & Demographics
          </button>

          <button
            style={{
              ...styles.tabBtn,
              borderBottom: activeTab === "vaccination" ? "3px solid #1976D2" : "none",
              color: activeTab === "vaccination" ? "#1976D2" : "#546E7A",
              fontWeight: activeTab === "vaccination" ? "700" : "600",
            }}
            onClick={() => setActiveTab("vaccination")}
          >
            <FiShield style={{ marginRight: 6 }} /> Immunization Tracker
          </button>

          <button
            style={{
              ...styles.tabBtn,
              borderBottom: activeTab === "growth" ? "3px solid #1976D2" : "none",
              color: activeTab === "growth" ? "#1976D2" : "#546E7A",
              fontWeight: activeTab === "growth" ? "700" : "600",
            }}
            onClick={() => setActiveTab("growth")}
          >
            <FiTrendingUp style={{ marginRight: 6 }} /> WHO Growth Curves
          </button>
        </div>

        {/* Body */}
        <div style={styles.body}>
          {activeTab === "overview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              {/* Demographics Grid */}
              <div style={styles.detailsGrid}>
                <div style={styles.infoCard}>
                  <h4 style={styles.cardTitle}>Basic Demographics</h4>
                  <p><strong>Child Name:</strong> {child.childName}</p>
                  <p><strong>Mother Name:</strong> {child.motherName || child.parentName}</p>
                  <p><strong>Gender:</strong> {child.gender}</p>
                  <p><strong>Age:</strong> {child.ageMonths} Months</p>
                  <p><strong>DOB:</strong> {child.dob || "Not Specified"}</p>
                  <p><strong>Village:</strong> {child.village}</p>
                  <p><strong>Blood Group:</strong> {child.bloodGroup || "A+"}</p>
                </div>

                <div style={styles.infoCard}>
                  <h4 style={styles.cardTitle}>Physical & Birth Details</h4>
                  <p><strong>Birth Weight:</strong> {child.birthWeight} kg</p>
                  <p><strong>Current Weight:</strong> {weight} kg</p>
                  <p><strong>Height:</strong> {height} cm</p>
                  <p><strong>BMI:</strong> {bmi}</p>
                  <p><strong>Nutrition Status:</strong> {child.nutritionStatus}</p>
                  <p><strong>Vaccination Status:</strong> {child.vaccinationStatus}</p>
                </div>
              </div>

              {/* GROWTH MONITORING EHR TIMELINE */}
              <div style={styles.timelineSection}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                  <h3 style={{ margin: 0, color: "#1B5E20", fontSize: "16px", display: "flex", alignItems: "center" }}>
                    <FiSmile style={{ marginRight: 6, color: "#2E7D32" }} /> Child Growth Monitoring Timeline (Newest first)
                  </h3>
                  <button
                    style={styles.addVisitBtn}
                    onClick={() => {
                      setSelectedVisit(null);
                      setIsVisitModalOpen(true);
                    }}
                  >
                    <FiPlus style={{ marginRight: 6 }} /> Add Growth Visit
                  </button>
                </div>

                {loadingVisits ? (
                  <div style={{ textAlign: "center", padding: "20px", color: "#2E7D32" }}>
                    Loading Growth Visit records...
                  </div>
                ) : visits.length === 0 ? (
                  <div style={styles.emptyBox}>
                    <p style={{ color: "#78909C", margin: 0, fontSize: "13px" }}>
                      No growth monitoring visits recorded yet. Click "+ Add Growth Visit" to record the checkup.
                    </p>
                  </div>
                ) : (
                  <div style={styles.visitList}>
                    {visits.map((v, idx) => {
                      const vId = v.visitId || v._id;
                      const isSAM = v.nutritionStatus?.includes("SAM") || v.nutritionStatus?.includes("Severely");
                      return (
                        <div
                          key={vId || idx}
                          style={{
                            ...styles.visitCard,
                            borderLeft: `4px solid ${isSAM ? "#D32F2F" : "#2E7D32"}`,
                          }}
                        >
                          <div style={styles.visitHeader}>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <span style={styles.visitBadge}>Growth Checkup #{visits.length - idx}</span>
                              <span style={{ fontSize: "12px", color: "#546E7A", fontWeight: "600" }}>
                                <FiCalendar style={{ marginRight: 4 }} /> {v.visitDate}
                              </span>
                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: "800",
                                  color: isSAM ? "#D32F2F" : "#2E7D32",
                                  backgroundColor: isSAM ? "#FFEBEE" : "#E8F5E9",
                                  padding: "2px 8px",
                                  borderRadius: "6px",
                                }}
                              >
                                {v.nutritionStatus || "Normal Growth"}
                              </span>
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
                                <FiEdit3 style={{ marginRight: 4 }} /> Edit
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
                              <span style={styles.vLabel}>Weight & Height</span>
                              <strong>{v.weight || "N/A"} kg | {v.height || "N/A"} cm</strong>
                            </div>
                            <div>
                              <span style={styles.vLabel}>Head Circumference</span>
                              <strong>{v.headCircumference || "N/A"} cm</strong>
                            </div>
                            <div>
                              <span style={styles.vLabel}>Vaccines & Supplements</span>
                              <strong>
                                {v.vaccinationsGiven?.length ? v.vaccinationsGiven.join(", ") : "None"}
                                {v.vitaminA ? " | Vit-A" : ""}
                              </strong>
                            </div>
                            <div>
                              <span style={styles.vLabel}>Follow-up & Worker</span>
                              <strong>Next: {v.followUpDate || "None"}</strong>
                              <div style={{ fontSize: "11px", color: "#546E7A" }}>
                                👨‍⚕️ {v.workerName || v.workerId || "ASH-1001"}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "vaccination" && <VaccinationTracker child={child} />}

          {activeTab === "growth" && <ChildGrowthChart child={child} />}
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Child Record"
        message={`Are you sure you want to delete the record for "${child.childName}"?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />

      {/* CHILD VISIT MODAL */}
      <ChildVisitModal
        isOpen={isVisitModalOpen}
        child={child}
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
              <h3 style={{ margin: 0, color: "#1B5E20" }}>
                Growth Checkup Details - {detailModal.visit.visitId}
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
              <div><strong>Nutrition Status:</strong> {detailModal.visit.nutritionStatus}</div>
              <div><strong>Weight:</strong> {detailModal.visit.weight} kg</div>
              <div><strong>Height:</strong> {detailModal.visit.height} cm</div>
              <div><strong>Head Circumference:</strong> {detailModal.visit.headCircumference || "N/A"} cm</div>
              <div><strong>Vaccinations Administered:</strong> {detailModal.visit.vaccinationsGiven?.join(", ") || "None"}</div>
              <div><strong>Vitamin A:</strong> {detailModal.visit.vitaminA ? "Yes" : "No"}</div>
              <div><strong>Deworming:</strong> {detailModal.visit.deworming ? "Yes" : "No"}</div>
              <div><strong>Developmental Milestones:</strong> {detailModal.visit.developmentMilestones || "N/A"}</div>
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
    backgroundColor: "#F4F8FC",
    padding: "32px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  card: {
    backgroundColor: "white",
    padding: "32px",
    borderRadius: "16px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
    border: "1px solid #ECEFF1",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    marginBottom: "12px",
    display: "flex",
    alignItems: "center",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  avatar: {
    fontSize: "36px",
    backgroundColor: "#E8F5E9",
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  childName: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  subtext: {
    fontSize: "13px",
    color: "#546E7A",
    margin: "4px 0 0 0",
  },
  actions: {
    display: "flex",
    gap: "10px",
  },
  addVisitBtn: {
    padding: "9px 16px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#2E7D32",
    color: "#FFF",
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
    color: "#FFF",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  highlightsBar: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "12px",
    backgroundColor: "#F8FAFC",
    padding: "16px",
    borderRadius: "12px",
    marginBottom: "24px",
    border: "1px solid #E2E8F0",
  },
  hItem: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  hLabel: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "700",
  },
  hVal: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
  },
  badge: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#2E7D32",
    backgroundColor: "#E8F5E9",
    padding: "2px 8px",
    borderRadius: "6px",
    width: "fit-content",
  },
  tabBar: {
    display: "flex",
    gap: "16px",
    borderBottom: "2px solid #ECEFF1",
    marginBottom: "24px",
  },
  tabBtn: {
    padding: "12px 16px",
    background: "none",
    border: "none",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  body: {
    minHeight: "200px",
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },
  infoCard: {
    backgroundColor: "#F8FAFC",
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
  },
  cardTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    marginTop: 0,
    marginBottom: "12px",
    borderBottom: "1px solid #E2E8F0",
    paddingBottom: "8px",
  },
  timelineSection: {
    backgroundColor: "#F8FAFC",
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
  },
  emptyBox: {
    textAlign: "center",
    padding: "24px",
    backgroundColor: "#FFFFFF",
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
    backgroundColor: "#E8F5E9",
    color: "#1B5E20",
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
    backgroundColor: "#E8F5E9",
    color: "#1B5E20",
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
    backgroundColor: "#E8F5E9",
  },
};

export default ChildDetailsScreen;