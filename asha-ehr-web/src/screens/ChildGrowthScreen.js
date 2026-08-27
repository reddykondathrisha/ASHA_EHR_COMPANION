import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiActivity, FiAlertTriangle, FiTrendingUp } from "react-icons/fi";
import BottomNav from "../components/BottomNav";
import ChildGrowthChart from "../components/child/ChildGrowthChart";

function ChildGrowthScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState("");

  const fetchChildren = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/children/${workerId}`);
      const data = Array.isArray(response.data) ? response.data : [];
      setChildren(data);
      if (data.length > 0) {
        setSelectedChildId(data[0]._id);
      }
    } catch (error) {
      console.log(error);
    }
  }, [workerId]);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  const selectedChild = children.find((c) => String(c._id || c.childId || c.id) === String(selectedChildId)) || children[0];

  const severeCases = children.filter((c) => {
    const status = (c.nutritionStatus || c.growthStatus || c.healthStatus || "").toLowerCase();
    return status.includes("severe") || status === "sam" || status.includes("high risk");
  });

  const moderateCases = children.filter((c) => {
    const status = (c.nutritionStatus || c.growthStatus || c.healthStatus || "").toLowerCase();
    return status.includes("moderate") || status === "mam" || (status.includes("underweight") && !status.includes("severe"));
  });

  return (
    <div style={styles.container}>
      <div style={styles.mainWrapper}>
        {/* Header */}
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate("/children")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Children List
          </button>
          <h1 style={styles.title}>👶 Pediatric Growth & Malnutrition Monitoring</h1>
          <p style={styles.subtitle}>
            WHO Standard Growth Curves & Malnutrition Risk Tracking for ASHA Workers
          </p>
        </div>

        {/* Severe & Moderate Risk Warning Banners */}
        <div style={styles.alertGrid}>
          <div style={{ ...styles.alertCard, borderLeft: "5px solid #D32F2F" }}>
            <div style={styles.alertHeader}>
              <FiAlertTriangle style={{ color: "#D32F2F", fontSize: "20px", marginRight: "8px" }} />
              <h3 style={{ margin: 0, color: "#C62828" }}>
                Severe Malnutrition (SAM): {severeCases.length} Cases
              </h3>
            </div>
            <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: "#546E7A" }}>
              Requires immediate therapeutic food supplementation & Medical Officer referral.
            </p>
          </div>

          <div style={{ ...styles.alertCard, borderLeft: "5px solid #ED6C02" }}>
            <div style={styles.alertHeader}>
              <FiActivity style={{ color: "#ED6C02", fontSize: "20px", marginRight: "8px" }} />
              <h3 style={{ margin: 0, color: "#E65100" }}>
                Moderate Malnutrition (MAM): {moderateCases.length} Cases
              </h3>
            </div>
            <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: "#546E7A" }}>
              Requires weekly weight tracking & Anganwadi supplementary nutrition ration.
            </p>
          </div>
        </div>

        {/* Interactive Growth Trajectory Selector */}
        {children.length > 0 && (
          <div style={styles.chartSectionCard}>
            <div style={styles.selectorHeader}>
              <div>
                <h3 style={{ margin: 0, color: "#0D47A1" }}>
                  <FiTrendingUp style={{ marginRight: 8 }} /> WHO Growth Percentile Trajectory
                </h3>
                <p style={{ margin: "2px 0 0 0", fontSize: "13px", color: "#546E7A" }}>
                  Select child to view growth curve comparison against WHO standard thresholds
                </p>
              </div>

              <select
                value={selectedChildId}
                onChange={(e) => setSelectedChildId(e.target.value)}
                style={styles.childSelect}
              >
                {children.map((c) => {
                  const targetVal = c._id || c.childId || c.id;
                  return (
                    <option key={targetVal} value={targetVal}>
                      {c.childName || c.name || "Child"} ({c.ageMonths || c.age || 0}m, {c.currentWeight || c.weight || "-"}kg)
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedChild && <ChildGrowthChart child={selectedChild} />}
          </div>
        )}

        {/* Children Growth Roster Grid */}
        <h3 style={{ color: "#0D47A1", margin: "24px 0 14px 0" }}>Registered Children Growth Roster</h3>
        
        <div style={styles.rosterGrid}>
          {children.map((item) => {
            const wt = Number(item.currentWeight || item.weight || 0);
            const ht = Number(item.height || 0);
            const bmi = ht > 0 && wt > 0 ? (wt / Math.pow(ht / 100, 2)).toFixed(1) : "-";

            const isSevere =
              item.nutritionStatus === "Severe" || item.nutritionStatus === "Severely Underweight";
            const isModerate =
              item.nutritionStatus === "Moderate" || item.nutritionStatus === "Underweight";

            return (
              <div key={item._id} style={styles.growthCard}>
                <div style={styles.growthCardHeader}>
                  <div>
                    <h4 style={{ margin: 0, color: "#0D47A1", fontSize: "16px" }}>{item.childName}</h4>
                    <span style={{ fontSize: "12px", color: "#78909C" }}>
                      Mother: {item.motherName || item.parentName || "N/A"}
                    </span>
                  </div>
                  <span
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: isSevere ? "#FFEBEE" : isModerate ? "#FFF8E1" : "#E8F5E9",
                      color: isSevere ? "#C62828" : isModerate ? "#E65100" : "#1B5E20",
                    }}
                  >
                    {item.nutritionStatus || "Normal"}
                  </span>
                </div>

                <div style={styles.metricsRow}>
                  <div style={styles.mItem}>
                    <span style={styles.mLabel}>Age</span>
                    <span style={styles.mVal}>{item.ageMonths} Months</span>
                  </div>
                  <div style={styles.mItem}>
                    <span style={styles.mLabel}>Weight</span>
                    <span style={styles.mVal}>{wt ? `${wt} kg` : "-"}</span>
                  </div>
                  <div style={styles.mItem}>
                    <span style={styles.mLabel}>Height</span>
                    <span style={styles.mVal}>{ht ? `${ht} cm` : "-"}</span>
                  </div>
                  <div style={styles.mItem}>
                    <span style={styles.mLabel}>BMI</span>
                    <span style={styles.mVal}>{bmi}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F4F8FC",
    paddingBottom: "90px",
  },
  mainWrapper: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "24px 20px",
  },
  header: {
    marginBottom: "20px",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#1976D2",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    marginBottom: "10px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    color: "#0D47A1",
    fontSize: "26px",
    fontWeight: "700",
    margin: 0,
  },
  subtitle: {
    color: "#546E7A",
    margin: "4px 0 0 0",
    fontSize: "14px",
  },
  alertGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginBottom: "24px",
  },
  alertCard: {
    backgroundColor: "#FFFFFF",
    padding: "16px 20px",
    borderRadius: "12px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
  },
  alertHeader: {
    display: "flex",
    alignItems: "center",
  },
  chartSectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    marginBottom: "24px",
  },
  selectorHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "12px",
  },
  childSelect: {
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    fontWeight: "600",
    color: "#0D47A1",
    outline: "none",
  },
  rosterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
  },
  growthCard: {
    backgroundColor: "#FFFFFF",
    padding: "16px",
    borderRadius: "12px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
  },
  growthCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  statusBadge: {
    padding: "3px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
  },
  metricsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    backgroundColor: "#FAFAFA",
    padding: "10px",
    borderRadius: "8px",
  },
  mItem: {
    display: "flex",
    flexDirection: "column",
    textAlign: "center",
  },
  mLabel: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
  },
  mVal: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#263238",
  },
};

export default ChildGrowthScreen;
