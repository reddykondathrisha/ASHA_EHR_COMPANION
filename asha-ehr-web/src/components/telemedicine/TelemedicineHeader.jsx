import React from "react";
import { FaUserMd, FaSync, FaShieldAlt, FaUserCheck } from "react-icons/fa";

const TelemedicineHeader = ({ onRefresh, loading, activeRole = "worker", onToggleRole }) => {
  return (
    <div style={styles.headerBanner}>
      <div style={styles.leftContainer}>
        <div style={styles.iconBadge}>
          <FaUserMd size={32} color="#ffffff" />
        </div>
        <div>
          <div style={styles.titleRow}>
            <h1 style={styles.title}>Doctor Consultation & Referral</h1>
            <span style={styles.liveBadge}>
              <span style={styles.liveDot} /> {activeRole === "doctor" ? "Doctor Portal" : "ASHA Worker Mode"}
            </span>
            <span style={styles.systemBadge}>
              <FaShieldAlt style={{ marginRight: "4px" }} /> EHR Connected
            </span>
          </div>
          <p style={styles.subtitle}>
            Submit patient information for doctor review, clinical assessment, referral and follow-up.
          </p>
        </div>
      </div>

      <div style={styles.rightContainer}>
        <button
          onClick={onToggleRole}
          style={{ ...styles.roleBtn, backgroundColor: activeRole === "doctor" ? "#0D47A1" : "#2E7D32" }}
          title="Switch Medical View Role"
        >
          <FaUserCheck style={{ marginRight: "6px" }} />
          {activeRole === "doctor" ? "Mode: Doctor Portal" : "Mode: ASHA Worker"}
        </button>

        <button
          onClick={onRefresh}
          disabled={loading}
          style={styles.refreshBtn}
          title="Refresh Portal Data"
        >
          <FaSync className={loading ? "spin-icon" : ""} style={{ marginRight: "8px" }} />
          {loading ? "Refreshing..." : "Sync Consultations"}
        </button>
      </div>
    </div>
  );
};

const styles = {
  headerBanner: {
    backgroundColor: "#1976D2",
    backgroundImage: "linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)",
    borderRadius: "16px",
    padding: "24px 30px",
    color: "#ffffff",
    boxShadow: "0 8px 24px rgba(13, 71, 161, 0.2)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "28px",
    flexWrap: "wrap",
    gap: "20px"
  },
  leftContainer: {
    display: "flex",
    alignItems: "center",
    gap: "20px"
  },
  iconBadge: {
    width: "60px",
    height: "60px",
    borderRadius: "14px",
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    backdropFilter: "blur(5px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.25)"
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap"
  },
  title: {
    fontSize: "24px",
    fontWeight: "700",
    margin: 0,
    letterSpacing: "-0.5px"
  },
  liveBadge: {
    backgroundColor: "rgba(46, 125, 50, 0.9)",
    color: "#ffffff",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
  },
  liveDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#76FF03"
  },
  systemBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "500",
    display: "inline-flex",
    alignItems: "center"
  },
  subtitle: {
    fontSize: "13px",
    opacity: 0.9,
    margin: "6px 0 0 0",
    fontWeight: "400"
  },
  rightContainer: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  roleBtn: {
    color: "#ffffff",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    padding: "10px 16px",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
  },
  refreshBtn: {
    backgroundColor: "#ffffff",
    color: "#0D47A1",
    border: "none",
    padding: "10px 18px",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
  }
};

export default TelemedicineHeader;
