import React, { useState, useEffect } from "react";
import { FiWifi, FiWifiOff, FiClock } from "react-icons/fi";

import { useNavigate } from "react-router-dom";
import { getPendingCountsByCategory } from "../../utils/indexedDBStorage";

function OfflineStatusCard() {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);

  const updateCounts = async () => {
    try {
      const counts = await getPendingCountsByCategory();
      setPendingCount(counts.total || 0);
    } catch (err) {
      console.error("Error updating pending counts:", err);
    }
  };

  useEffect(() => {
    updateCounts();

    const handleOnline = () => {
      setIsOnline(true);
      updateCounts();
    };

    const handleOffline = () => {
      setIsOnline(false);
      updateCounts();
    };

    const handleQueueChange = () => {
      updateCounts();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("offline-queue-updated", handleQueueChange);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("offline-queue-updated", handleQueueChange);
    };
  }, []);

  return (
    <div
      style={styles.card}
      onClick={() => navigate("/sync")}
      title="Click to open Offline Sync Dashboard"
    >
      <div style={styles.iconBox(isOnline, pendingCount)}>
        {!isOnline ? (
          <FiWifiOff style={{ fontSize: 18, color: "#D32F2F" }} />
        ) : pendingCount > 0 ? (
          <FiClock style={{ fontSize: 18, color: "#ED6C02" }} />
        ) : (
          <FiWifi style={{ fontSize: 18, color: "#2E7D32" }} />
        )}
      </div>

      <div>
        <div style={styles.titleRow}>
          <span style={styles.dot(isOnline, pendingCount)} />
          <strong style={styles.statusText(isOnline, pendingCount)}>
            {!isOnline
              ? "🔴 Offline Mode"
              : pendingCount > 0
              ? "🟡 Pending Sync"
              : "🟢 Online"}
          </strong>
        </div>

        <div style={styles.subText}>
          {!isOnline
            ? "Working in Offline Mode"
            : pendingCount > 0
            ? `Pending Records: ${pendingCount}`
            : "All records synchronized"}
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "10px 16px",
    display: "inline-flex",
    alignItems: "center",
    gap: "12px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
    border: "1px solid #E0E0E0",
    cursor: "pointer",
    transition: "transform 0.2s ease, boxShadow 0.2s ease",
  },
  iconBox: (isOnline, pending) => ({
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: !isOnline ? "#FFEBEE" : pending > 0 ? "#FFF3E0" : "#E8F5E9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  dot: (isOnline, pending) => ({
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: !isOnline ? "#D32F2F" : pending > 0 ? "#ED6C02" : "#2E7D32",
  }),
  statusText: (isOnline, pending) => ({
    fontSize: "12.5px",
    color: !isOnline ? "#D32F2F" : pending > 0 ? "#E65100" : "#2E7D32",
    margin: 0,
  }),
  subText: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
  },
};

export default OfflineStatusCard;
