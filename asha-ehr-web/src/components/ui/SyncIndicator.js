import React from "react";
import { FiWifi, FiWifiOff, FiClock } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useNetworkStatus } from "../../hooks/useNetworkStatus";

function SyncIndicator() {
  const navigate = useNavigate();
  const { isOnline, pendingCount } = useNetworkStatus();

  return (
    <div
      style={styles.container}
      onClick={() => navigate("/sync-status")}
      title="Click to open Offline Synchronization Dashboard"
    >
      <div style={styles.iconCircle(isOnline, pendingCount)}>
        {!isOnline ? (
          <FiWifiOff style={{ fontSize: 16, color: "#D32F2F" }} />
        ) : pendingCount > 0 ? (
          <FiClock style={{ fontSize: 16, color: "#E65100" }} />
        ) : (
          <FiWifi style={{ fontSize: 16, color: "#2E7D32" }} />
        )}
      </div>

      <div style={styles.textColumn}>
        <div style={styles.statusRow}>
          <span style={styles.statusDot(isOnline, pendingCount)} />
          <strong style={styles.statusText(isOnline, pendingCount)}>
            {!isOnline
              ? "🔴 Offline"
              : pendingCount > 0
              ? "🟡 Pending Sync"
              : "🟢 Online"}
          </strong>
        </div>

        <div style={styles.subText}>
          {!isOnline
            ? "Working Offline"
            : pendingCount > 0
            ? `${pendingCount} Records Waiting`
            : "All Records Synced"}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    padding: "6px 14px",
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
    border: "1px solid #CFD8DC",
    cursor: "pointer",
    userSelect: "none",
  },
  iconCircle: (isOnline, pending) => ({
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    backgroundColor: !isOnline ? "#FFEBEE" : pending > 0 ? "#FFF3E0" : "#E8F5E9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  statusRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  statusDot: (isOnline, pending) => ({
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    backgroundColor: !isOnline ? "#D32F2F" : pending > 0 ? "#ED6C02" : "#2E7D32",
  }),
  statusText: (isOnline, pending) => ({
    fontSize: "12px",
    fontWeight: "800",
    color: !isOnline ? "#D32F2F" : pending > 0 ? "#E65100" : "#2E7D32",
  }),
  subText: {
    fontSize: "10.5px",
    color: "#78909C",
    fontWeight: "600",
  },
};

export default SyncIndicator;
