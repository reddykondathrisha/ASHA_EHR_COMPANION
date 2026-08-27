import React from "react";
import { FiCheckCircle, FiClock, FiRefreshCw, FiAlertTriangle } from "react-icons/fi";

const SyncBadge = ({ status = "synced" }) => {
  switch (status) {
    case "pending":
      return (
        <span style={{ ...styles.badge, backgroundColor: "#FFF3E0", color: "#E65100" }}>
          <FiClock style={{ marginRight: "4px" }} /> Pending Sync
        </span>
      );
    case "syncing":
      return (
        <span style={{ ...styles.badge, backgroundColor: "#E1F5FE", color: "#0288D1" }}>
          <FiRefreshCw className="spin-icon" style={{ marginRight: "4px" }} /> Syncing...
        </span>
      );
    case "failed":
      return (
        <span style={{ ...styles.badge, backgroundColor: "#FFEBEE", color: "#C62828" }}>
          <FiAlertTriangle style={{ marginRight: "4px" }} /> Sync Failed
        </span>
      );
    case "synced":
    default:
      return (
        <span style={{ ...styles.badge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
          <FiCheckCircle style={{ marginRight: "4px" }} /> Synced
        </span>
      );
  }
};

const styles = {
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11.5px",
    fontWeight: "700",
  },
};

export default SyncBadge;
