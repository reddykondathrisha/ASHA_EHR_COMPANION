import React, { useState } from "react";
import {
  FiX,
  FiUser,
  FiActivity,
  FiShield,
  FiTrendingUp,
  FiEdit3,
  FiTrash2,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import VaccinationTracker from "./VaccinationTracker";
import ChildGrowthChart from "./ChildGrowthChart";

const ChildProfileModal = ({
  isOpen,
  child,
  onClose,
  onEdit,
  onDelete,
  onSaveChildData,
}) => {
  const [activeTab, setActiveTab] = useState("overview");

  const isModalOpen = isOpen !== undefined ? isOpen : Boolean(child);
  if (!isModalOpen || !child) return null;

  // Calculate BMI: weight (kg) / (height (m))^2
  const weight = Number(child.currentWeight || child.weight || 0);
  const height = Number(child.height || 0);
  const bmi =
    height > 0 && weight > 0
      ? (weight / Math.pow(height / 100, 2)).toFixed(1)
      : "N/A";

  const getNutritionBadge = (status) => {
    switch (status) {
      case "Severe":
      case "Severely Underweight":
        return { bg: "#FFEBEE", color: "#C62828", text: "🔴 Severe Malnutrition" };
      case "Moderate":
      case "Underweight":
        return { bg: "#FFF8E1", color: "#E65100", text: "🟠 Moderate Underweight" };
      default:
        return { bg: "#E8F5E9", color: "#1B5E20", text: "🟢 Normal / Healthy" };
    }
  };

  const nutBadge = getNutritionBadge(child.nutritionStatus);

  const handleUpdateVaccineList = (updatedVaccines) => {
    if (onSaveChildData) {
      onSaveChildData({
        ...child,
        vaccines: updatedVaccines,
        vaccinationStatus: updatedVaccines.every((v) => v.status === "Completed")
          ? "Completed"
          : "Pending",
      });
    }
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal}>
        {/* Modal Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleGroup}>
            <div style={styles.avatar}>👶</div>
            <div>
              <h2 style={styles.childName}>{child.childName}</h2>
              <p style={styles.subtext}>
                Mother: <strong>{child.motherName || child.parentName || "N/A"}</strong> •{" "}
                Village: <strong>{child.village || "N/A"}</strong>
              </p>
            </div>
          </div>

          <div style={styles.headerActions}>
            <button
              style={styles.editBtn}
              onClick={() => {
                onClose();
                onEdit(child);
              }}
            >
              <FiEdit3 style={{ marginRight: 6 }} /> Edit Profile
            </button>
            <button
              style={styles.deleteBtn}
              onClick={() => {
                onClose();
                onDelete(child);
              }}
            >
              <FiTrash2 style={{ marginRight: 6 }} /> Delete
            </button>
            <button style={styles.closeBtn} onClick={onClose}>
              <FiX />
            </button>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div style={styles.highlightsBar}>
          <div style={styles.highlightItem}>
            <span style={styles.highlightLabel}>Age</span>
            <span style={styles.highlightValue}>{child.ageMonths} Months</span>
          </div>

          <div style={styles.highlightItem}>
            <span style={styles.highlightLabel}>Gender</span>
            <span style={styles.highlightValue}>{child.gender || "N/A"}</span>
          </div>

          <div style={styles.highlightItem}>
            <span style={styles.highlightLabel}>Current Weight</span>
            <span style={styles.highlightValue}>{weight ? `${weight} kg` : "-"}</span>
          </div>

          <div style={styles.highlightItem}>
            <span style={styles.highlightLabel}>Height</span>
            <span style={styles.highlightValue}>{height ? `${height} cm` : "-"}</span>
          </div>

          <div style={styles.highlightItem}>
            <span style={styles.highlightLabel}>BMI</span>
            <span style={styles.highlightValue}>{bmi}</span>
          </div>

          <div style={styles.highlightItem}>
            <span style={styles.highlightLabel}>Nutrition</span>
            <span
              style={{
                ...styles.badge,
                backgroundColor: nutBadge.bg,
                color: nutBadge.color,
              }}
            >
              {nutBadge.text}
            </span>
          </div>
        </div>

        {/* Tab Switcher Navigation */}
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
            <FiUser style={{ marginRight: 6 }} /> Overview & History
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
            <FiShield style={{ marginRight: 6 }} /> Vaccination Tracker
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

          <button
            style={{
              ...styles.tabBtn,
              borderBottom: activeTab === "assessment" ? "3px solid #1976D2" : "none",
              color: activeTab === "assessment" ? "#1976D2" : "#546E7A",
              fontWeight: activeTab === "assessment" ? "700" : "600",
            }}
            onClick={() => setActiveTab("assessment")}
          >
            <FiActivity style={{ marginRight: 6 }} /> Health Assessment
          </button>
        </div>

        {/* Modal Tab Contents */}
        <div style={styles.body}>
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div style={styles.tabContent}>
              <div style={styles.detailsGrid}>
                {/* Basic Demographics Card */}
                <div style={styles.infoCard}>
                  <h4 style={styles.infoCardTitle}>Child Demographics</h4>
                  <div style={styles.row}>
                    <span style={styles.label}>Child Name:</span>
                    <span style={styles.val}>{child.childName}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Mother / Parent:</span>
                    <span style={styles.val}>{child.motherName || child.parentName || "N/A"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Age (Months):</span>
                    <span style={styles.val}>{child.ageMonths} Months</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Date of Birth:</span>
                    <span style={styles.val}>{child.dob || "Not Recorded"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Gender:</span>
                    <span style={styles.val}>{child.gender || "Not Specified"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Village:</span>
                    <span style={styles.val}>{child.village || "N/A"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Blood Group:</span>
                    <span style={styles.val}>{child.bloodGroup || "A+"}</span>
                  </div>
                </div>

                {/* Birth & Physical Measurements */}
                <div style={styles.infoCard}>
                  <h4 style={styles.infoCardTitle}>Birth & Physical Stats</h4>
                  <div style={styles.row}>
                    <span style={styles.label}>Birth Weight:</span>
                    <span style={styles.val}>{child.birthWeight ? `${child.birthWeight} kg` : "-"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Current Weight:</span>
                    <span style={styles.val}>{weight ? `${weight} kg` : "-"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Height:</span>
                    <span style={styles.val}>{height ? `${height} cm` : "-"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>BMI Index:</span>
                    <span style={styles.val}>{bmi}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Delivery Type:</span>
                    <span style={styles.val}>{child.birthDetails?.deliveryType || "Normal Delivery"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Delivery Place:</span>
                    <span style={styles.val}>{child.birthDetails?.place || "PHC / Hospital"}</span>
                  </div>
                </div>

                {/* Medical History & Notes */}
                <div style={{ ...styles.infoCard, gridColumn: "span 2" }}>
                  <h4 style={styles.infoCardTitle}>Medical Records & ASHA Notes</h4>
                  <div style={styles.row}>
                    <span style={styles.label}>Allergies:</span>
                    <span style={styles.val}>{child.allergies || "None reported"}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Medical History:</span>
                    <span style={styles.val}>{child.medicalHistory || "No past surgeries or chronic illnesses recorded."}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Current Medications:</span>
                    <span style={styles.val}>{child.medications || "Iron & Folic Acid supplements, Vitamin D drops."}</span>
                  </div>
                  <div style={styles.row}>
                    <span style={styles.label}>Doctor / ASHA Notes:</span>
                    <span style={styles.val}>{child.doctorNotes || "Child is active. Mother advised on balanced weaning foods."}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VACCINATION TRACKER */}
          {activeTab === "vaccination" && (
            <div style={styles.tabContent}>
              <VaccinationTracker
                child={child}
                onUpdateVaccine={handleUpdateVaccineList}
              />
            </div>
          )}

          {/* TAB 3: WHO GROWTH CHARTS */}
          {activeTab === "growth" && (
            <div style={styles.tabContent}>
              <div style={styles.chartHeader}>
                <h4 style={{ margin: "0 0 4px 0", color: "#0D47A1" }}>
                  WHO Child Growth Standard Trajectory
                </h4>
                <p style={{ margin: 0, fontSize: "13px", color: "#546E7A" }}>
                  Comparing weight development against standard WHO z-score growth curves
                </p>
              </div>
              <ChildGrowthChart child={child} />
            </div>
          )}

          {/* TAB 4: HEALTH RISK ASSESSMENT */}
          {activeTab === "assessment" && (
            <div style={styles.tabContent}>
              <div style={styles.assessmentBox}>
                <h4 style={{ margin: "0 0 12px 0", color: "#0D47A1" }}>
                  Pediatric Health & Nutrition Badges
                </h4>

                <div style={styles.badgeList}>
                  {child.nutritionStatus === "Normal" && (
                    <div style={{ ...styles.assessBadge, backgroundColor: "#E8F5E9", color: "#1B5E20" }}>
                      <FiCheckCircle style={{ marginRight: 6 }} /> Healthy Growth (Normal Weight-for-Age)
                    </div>
                  )}

                  {(child.nutritionStatus === "Moderate" || child.nutritionStatus === "Underweight") && (
                    <div style={{ ...styles.assessBadge, backgroundColor: "#FFF8E1", color: "#E65100" }}>
                      <FiAlertCircle style={{ marginRight: 6 }} /> Moderate Malnutrition (Supplementary Nutrition Required)
                    </div>
                  )}

                  {(child.nutritionStatus === "Severe" || child.nutritionStatus === "Severely Underweight") && (
                    <div style={{ ...styles.assessBadge, backgroundColor: "#FFEBEE", color: "#C62828" }}>
                      <FiAlertCircle style={{ marginRight: 6 }} /> High Risk - Severe Acute Malnutrition (SAM Referral)
                    </div>
                  )}

                  {child.vaccinationStatus === "Completed" ? (
                    <div style={{ ...styles.assessBadge, backgroundColor: "#E3F2FD", color: "#1565C0" }}>
                      <FiCheckCircle style={{ marginRight: 6 }} /> Fully Immunized Up-To-Date
                    </div>
                  ) : (
                    <div style={{ ...styles.assessBadge, backgroundColor: "#FFF3E0", color: "#ED6C02" }}>
                      <FiAlertCircle style={{ marginRight: 6 }} /> Vaccination Pending: {child.nextVaccine || "Due Dose"}
                    </div>
                  )}
                </div>

                <div style={styles.recommendBox}>
                  <h5 style={{ margin: "0 0 6px 0", color: "#0D47A1" }}>ASHA Action Protocol & Guidance:</h5>
                  <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px", color: "#37474F", lineHeight: "1.6" }}>
                    <li>Monitor weight monthly during Anganwadi VHSND sessions.</li>
                    <li>Ensure mother administers Vitamin A and IFA syrup as prescribed.</li>
                    <li>Provide counseling on age-appropriate complementary feeding.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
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
    zIndex: 99999,
  },
  modal: {
    background: "#FFFFFF",
    borderRadius: "16px",
    width: "92%",
    maxWidth: "860px",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #ECEFF1",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  avatar: {
    fontSize: "32px",
    background: "#E3F2FD",
    width: "52px",
    height: "52px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  childName: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  subtext: {
    fontSize: "13px",
    color: "#546E7A",
    margin: "2px 0 0 0",
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  editBtn: {
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  deleteBtn: {
    padding: "8px 12px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    fontSize: "22px",
    color: "#90A4AE",
    cursor: "pointer",
    marginLeft: "6px",
  },
  highlightsBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F4F8FC",
    padding: "12px 24px",
    borderBottom: "1px solid #ECEFF1",
    gap: "10px",
    flexWrap: "wrap",
  },
  highlightItem: {
    display: "flex",
    flexDirection: "column",
  },
  highlightLabel: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#78909C",
    textTransform: "uppercase",
  },
  highlightValue: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
  },
  badge: {
    padding: "3px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
  },
  tabBar: {
    display: "flex",
    borderBottom: "1px solid #ECEFF1",
    backgroundColor: "#FFFFFF",
    padding: "0 24px",
  },
  tabBtn: {
    padding: "12px 18px",
    background: "transparent",
    border: "none",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    transition: "all 0.2s ease",
  },
  body: {
    padding: "20px 24px",
    overflowY: "auto",
    flex: 1,
  },
  tabContent: {
    animation: "fadeIn 0.2s ease",
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },
  infoCard: {
    backgroundColor: "#FAFAFA",
    borderRadius: "10px",
    padding: "16px",
    border: "1px solid #ECEFF1",
  },
  infoCardTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: "0 0 12px 0",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    padding: "6px 0",
    borderBottom: "1px dashed #E0E0E0",
    fontSize: "13px",
  },
  label: {
    color: "#546E7A",
    fontWeight: "500",
  },
  val: {
    color: "#263238",
    fontWeight: "700",
    textAlign: "right",
  },
  chartHeader: {
    marginBottom: "14px",
  },
  assessmentBox: {
    backgroundColor: "#FAFAFA",
    borderRadius: "10px",
    padding: "20px",
    border: "1px solid #ECEFF1",
  },
  badgeList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "20px",
  },
  assessBadge: {
    padding: "12px 16px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
  },
  recommendBox: {
    backgroundColor: "#E3F2FD",
    padding: "14px 18px",
    borderRadius: "10px",
    borderLeft: "4px solid #1976D2",
  },
};

export default ChildProfileModal;
