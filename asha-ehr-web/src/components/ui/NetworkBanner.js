import React, { useState, useEffect, useCallback } from "react";
import { FiWifi, FiWifiOff, FiRefreshCw } from "react-icons/fi";
import { getOfflineQueue, syncAllPendingRecords } from "../../utils/offlineEngine";

const NetworkBanner = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const updateStatus = useCallback(() => {
    setIsOnline(navigator.onLine);
    const queue = getOfflineQueue();
    const pending = queue.filter((i) => i.syncStatus === "pending" || i.syncStatus === "failed");
    setPendingCount(pending.length);
  }, []);

  const handleTriggerSync = useCallback(async () => {
    if (!navigator.onLine || isSyncing) return;
    try {
      setIsSyncing(true);
      await syncAllPendingRecords();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
      updateStatus();
    }
  }, [isSyncing, updateStatus]);

  useEffect(() => {
    updateStatus();

    const handleOnline = () => {
      setIsOnline(true);
      updateStatus();
    };

    const handleOffline = () => {
      setIsOnline(false);
      updateStatus();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("offline-queue-updated", updateStatus);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("offline-queue-updated", updateStatus);
    };
  }, [handleTriggerSync, updateStatus]);

  // Don't render banner if online and zero pending records
  if (isOnline && pendingCount === 0 && !isSyncing) {
    return null;
  }

  return (
    <div
      style={{
        ...styles.banner,
        backgroundColor: !isOnline ? "#D32F2F" : isSyncing ? "#0288D1" : "#ED6C02",
      }}
      className="no-print"
    >
      <div style={styles.content}>
        {!isOnline ? (
          <>
            <FiWifiOff style={styles.icon} />
            <span>
              <strong>🔴 Offline Mode Active:</strong> Internet connection unavailable. All healthcare forms will save locally to device storage.
            </span>
          </>
        ) : isSyncing ? (
          <>
            <FiRefreshCw className="spin-icon" style={styles.icon} />
            <span>
              <strong>🔵 Synchronizing Offline Queue...</strong> Background upload in progress.
            </span>
          </>
        ) : (
          <>
            <FiWifi style={styles.icon} />
            <span>
              <strong>🟡 Internet Restored:</strong> {pendingCount} offline healthcare record(s) pending cloud synchronization.
            </span>
          </>
        )}
      </div>

      {isOnline && pendingCount > 0 && (
        <button
          style={styles.syncBtn}
          onClick={handleTriggerSync}
          disabled={isSyncing}
        >
          <FiRefreshCw className={isSyncing ? "spin-icon" : ""} style={{ marginRight: "4px" }} />
          {isSyncing ? "Syncing..." : "Sync Now"}
        </button>
      )}
    </div>
  );
};

const styles = {
  banner: {
    width: "100%",
    padding: "8px 24px",
    color: "#FFFFFF",
    fontSize: "12.5px",
    fontWeight: "700",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
    zIndex: 9990,
  },
  content: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  icon: {
    fontSize: "16px",
    flexShrink: 0,
  },
  syncBtn: {
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    border: "none",
    borderRadius: "6px",
    padding: "4px 10px",
    fontSize: "11.5px",
    fontWeight: "800",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default NetworkBanner;
