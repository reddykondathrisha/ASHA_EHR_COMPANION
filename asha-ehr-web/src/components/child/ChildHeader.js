import React from "react";
import { FiPlus, FiRefreshCw, FiTrendingUp, FiDownload } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const ChildHeader = ({
  workerId,
  onOpenAddModal,
  onRefresh,
  onExport,
  isRefreshing = false,
}) => {
  const navigate = useNavigate();

  return (
    <div style={styles.container} className="no-print">
      <div style={styles.topRow}>
        <div style={styles.titleSection}>
          <div style={styles.iconAvatar}>👶</div>
          <div>
            <h1 style={styles.mainTitle}>Child Health Management</h1>
            <p style={styles.subtitle}>
              ASHA EHR Companion • Worker ID:{" "}
              <span style={styles.workerBadge}>{workerId || "ASH-1001"}</span> •{" "}
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        <div style={styles.actionGroup}>
          <button
            style={styles.growthBtn}
            onClick={() => navigate("/child-growth")}
            title="View Growth Monitoring & Charts"
          >
            <FiTrendingUp style={{ marginRight: 6, fontSize: 16 }} /> Growth Charts
          </button>

          {onExport && (
            <button
              style={styles.secondaryBtn}
              onClick={onExport}
              title="Export Child Records"
            >
              <FiDownload style={{ marginRight: 6, fontSize: 16 }} /> Export
            </button>
          )}

          <button
            style={{
              ...styles.secondaryBtn,
              opacity: isRefreshing ? 0.7 : 1,
              cursor: isRefreshing ? "not-allowed" : "pointer",
            }}
            onClick={onRefresh}
            title="Refresh Data"
            disabled={isRefreshing}
          >
            <FiRefreshCw
              style={{
                marginRight: 6,
                fontSize: 15,
                transform: isRefreshing ? "rotate(360deg)" : "none",
                transition: "transform 0.8s ease-in-out",
              }}
            />{" "}
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button style={styles.addBtn} onClick={onOpenAddModal}>
            <FiPlus style={{ marginRight: 8, fontSize: 18 }} /> Add Child Record
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "20px",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
  },
  titleSection: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconAvatar: {
    fontSize: "34px",
    background: "#E3F2FD",
    width: "60px",
    height: "60px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.15)",
  },
  mainTitle: {
    color: "#0D47A1",
    margin: 0,
    fontSize: "26px",
    fontWeight: "700",
    letterSpacing: "-0.4px",
  },
  subtitle: {
    color: "#546E7A",
    margin: "4px 0 0 0",
    fontSize: "14px",
  },
  workerBadge: {
    background: "#1976D2",
    color: "#FFF",
    padding: "2px 8px",
    borderRadius: "6px",
    fontWeight: "600",
    fontSize: "12px",
  },
  actionGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  addBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "11px 20px",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
    transition: "all 0.2s ease",
  },
  growthBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "11px 16px",
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "600",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(13, 71, 161, 0.2)",
  },
  secondaryBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "11px 16px",
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    fontSize: "14px",
    fontWeight: "600",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    cursor: "pointer",
    boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
  },
};

export default ChildHeader;
