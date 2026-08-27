import React, { useState, useEffect } from "react";
import { FiWifi, FiRefreshCw, FiArrowRight, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { getPendingCountsByCategory } from "../../utils/indexedDBStorage";

function NetworkReturnBanner() {
  const navigate = useNavigate();
  const [showBanner, setShowBanner] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const checkPending = async () => {
    if (navigator.onLine) {
      const counts = await getPendingCountsByCategory();
      if (counts.total > 0) {
        setPendingCount(counts.total);
        setShowBanner(true);
      } else {
        setShowBanner(false);
      }
    } else {
      setShowBanner(false);
    }
  };

  useEffect(() => {
    checkPending();

    const handleOnline = () => {
      checkPending();
    };

    const handleQueueChange = () => {
      checkPending();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline-queue-updated", handleQueueChange);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline-queue-updated", handleQueueChange);
    };
  }, []);

  if (!showBanner || pendingCount === 0) return null;

  return (
    <div style={styles.banner} className="animate-slide-up">
      <div style={styles.bannerLeft}>
        <div style={styles.iconCircle}>
          <FiWifi style={{ fontSize: 18, color: "#2E7D32" }} />
        </div>
        <div>
          <strong style={styles.bannerTitle}>Internet Connected</strong>
          <div style={styles.bannerText}>
            You have <strong>{pendingCount} pending {pendingCount === 1 ? "record" : "records"}</strong> waiting for synchronization.
          </div>
        </div>
      </div>

      <div style={styles.bannerRight}>
        <button style={styles.syncBtn} onClick={() => navigate("/sync")}>
          <FiRefreshCw style={{ marginRight: 6 }} /> Sync Now <FiArrowRight style={{ marginLeft: 4 }} />
        </button>
        <button style={styles.closeBtn} onClick={() => setShowBanner(false)} title="Dismiss Banner">
          <FiX />
        </button>
      </div>
    </div>
  );
}

const styles = {
  banner: {
    backgroundColor: "#E8F5E9",
    border: "1px solid #C8E6C9",
    borderRadius: "12px",
    padding: "12px 20px",
    margin: "0 0 20px 0",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 4px 14px rgba(46, 125, 50, 0.1)",
    flexWrap: "wrap",
    gap: "12px",
  },
  bannerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconCircle: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTitle: {
    fontSize: "14px",
    color: "#2E7D32",
    fontWeight: "800",
  },
  bannerText: {
    fontSize: "12.5px",
    color: "#37474F",
  },
  bannerRight: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  syncBtn: {
    padding: "8px 16px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#2E7D32",
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: "12.5px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(46, 125, 50, 0.25)",
  },
  closeBtn: {
    background: "none",
    border: "none",
    fontSize: "18px",
    color: "#78909C",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
};

export default NetworkReturnBanner;
