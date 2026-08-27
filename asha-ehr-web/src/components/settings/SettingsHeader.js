import React from "react";
import { FiSettings, FiUser, FiShield, FiHelpCircle } from "react-icons/fi";

const SettingsHeader = ({
  workerId,
  workerName,
  activeTab,
  setActiveTab,
  profileImage,
}) => {
  const tabs = [
    { id: "all", label: "Overview & All Settings", icon: <FiSettings /> },
    { id: "profile", label: "Profile & Account", icon: <FiUser /> },
    { id: "security", label: "Security & Sessions", icon: <FiShield /> },
    { id: "help", label: "Help & System Info", icon: <FiHelpCircle /> },
  ];

  return (
    <div style={styles.container} className="no-print">
      <div style={styles.topRow}>
        <div style={styles.profileSummary}>
          <img
            src={
              profileImage ||
              "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
            }
            alt="Avatar"
            style={styles.avatar}
          />
          <div>
            <h1 style={styles.title}>System Settings & Profile</h1>
            <p style={styles.subtitle}>
              ASHA EHR Companion • Worker:{" "}
              <span style={styles.nameHighlight}>{workerName || "ASHA Worker"}</span> • ID:{" "}
              <span style={styles.workerBadge}>{workerId || "ASH-1001"}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div style={styles.tabRow}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              style={{
                ...styles.tabBtn,
                borderBottom: isActive ? "3px solid #1976D2" : "none",
                color: isActive ? "#1976D2" : "#546E7A",
                fontWeight: isActive ? "700" : "600",
                backgroundColor: isActive ? "#E3F2FD" : "transparent",
              }}
              onClick={() => setActiveTab(tab.id)}
            >
              <span style={styles.tabIcon}>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "24px",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "16px",
  },
  profileSummary: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  avatar: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "3px solid #1976D2",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.2)",
  },
  title: {
    color: "#0D47A1",
    fontSize: "26px",
    fontWeight: "700",
    margin: 0,
    letterSpacing: "-0.4px",
  },
  subtitle: {
    color: "#546E7A",
    margin: "4px 0 0 0",
    fontSize: "14px",
  },
  nameHighlight: {
    color: "#0D47A1",
    fontWeight: "700",
  },
  workerBadge: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    padding: "2px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
  },
  tabRow: {
    display: "flex",
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "4px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    overflowX: "auto",
  },
  tabBtn: {
    padding: "10px 16px",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
    transition: "all 0.2s ease",
  },
  tabIcon: {
    marginRight: "8px",
    fontSize: "16px",
    display: "flex",
    alignItems: "center",
  },
};

export default SettingsHeader;
