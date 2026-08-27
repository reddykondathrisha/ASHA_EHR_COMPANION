import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiWifi,
  FiWifiOff,
  FiRefreshCw,
  FiCheckCircle,
  FiClock,
  FiUsers,
  FiHeart,
  FiSmile,
  FiShield,
  FiFileText,

  FiActivity,
  FiArrowLeft,
  FiX,
} from "react-icons/fi";
import {
  getPendingCountsByCategory,
  getPendingRecords,
  getLastSyncTime,
} from "../utils/indexedDBStorage";
import { performManualBatchSync } from "../utils/offlineEngine";
import Toast from "../components/ui/Toast";

function SyncDashboardScreen() {
  const navigate = useNavigate();

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [counts, setCounts] = useState({
    patients: 0,
    maternal: 0,
    child: 0,
    vaccination: 0,
    prescription: 0,
    lab_tests: 0,
    total: 0,
  });
  const [lastSyncTime, setLastSyncTimeState] = useState(null);
  const [pendingRecordsList, setPendingRecordsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync Progress State
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState({
    current: 0,
    total: 0,
    percent: 0,
    currentRecordName: "",
    category: "",
  });
  const syncCancelledRef = useRef(false);

  // Completion Modal State
  const [completionSummary, setCompletionSummary] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const loadSyncData = async () => {
    try {
      setLoading(true);
      setIsOnline(navigator.onLine);
      const c = await getPendingCountsByCategory();
      setCounts(c);
      const recs = await getPendingRecords();
      setPendingRecordsList(recs);
      const lst = await getLastSyncTime();
      setLastSyncTimeState(lst);
    } catch (err) {
      console.error("Error loading sync data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSyncData();

    const handleOnline = () => {
      setIsOnline(true);
      loadSyncData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      loadSyncData();
    };

    const handleQueueChange = () => {
      loadSyncData();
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

  // START MANUAL SYNC
  const handleStartSync = async () => {
    if (!navigator.onLine) {
      setToast({ message: "No Internet Connection. Cannot synchronize.", type: "error" });
      return;
    }

    if (counts.total === 0) {
      setToast({ message: "All records are already synchronized!", type: "success" });
      return;
    }

    setIsSyncing(true);
    syncCancelledRef.current = false;
    setSyncProgress({ current: 0, total: counts.total, percent: 0, currentRecordName: "Starting...", category: "" });

    try {
      const summary = await performManualBatchSync(
        (current, total, currentItem) => {
          const percent = Math.round((current / total) * 100);
          setSyncProgress({
            current,
            total,
            percent,
            currentRecordName: currentItem.patientName || currentItem.title || "Record",
            category: currentItem.category || "patients",
          });
        },
        () => syncCancelledRef.current
      );

      setCompletionSummary(summary);
      await loadSyncData();
    } catch (err) {
      console.error("Sync error:", err);
      setToast({ message: err.message || "Failed to complete synchronization.", type: "error" });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCancelSync = () => {
    syncCancelledRef.current = true;
    setIsSyncing(false);
    setToast({ message: "Synchronization cancelled by user.", type: "warning" });
  };

  return (
    <div style={styles.container}>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Dashboard
          </button>
          <h2 style={styles.title}>🔄 Offline-First Synchronization Center</h2>
          <p style={styles.subtitle}>ANMOL / DHIS2 Standard Offline Persistence Engine</p>
        </div>

        <div style={styles.headerActions}>
          <button style={styles.refreshBtn} onClick={loadSyncData} disabled={loading}>
            <FiRefreshCw className={loading ? "spin-animation" : ""} style={{ marginRight: 6 }} /> Refresh Status
          </button>

          <button
            style={{
              ...styles.syncNowBtn,
              backgroundColor: !isOnline || counts.total === 0 ? "#B0BEC5" : "#1976D2",
              cursor: !isOnline || counts.total === 0 ? "not-allowed" : "pointer",
            }}
            onClick={handleStartSync}
            disabled={!isOnline || counts.total === 0 || isSyncing}
          >
            <FiRefreshCw style={{ marginRight: 6 }} /> Sync Now ({counts.total})
          </button>
        </div>
      </div>

      {/* NETWORK STATUS HEADER CARD */}
      <div style={styles.statusHeaderCard} className="glass-card">
        <div style={styles.statusLeft}>
          <div style={styles.statusIconCircle(isOnline)}>
            {isOnline ? <FiWifi style={{ fontSize: 24, color: "#2E7D32" }} /> : <FiWifiOff style={{ fontSize: 24, color: "#D32F2F" }} />}
          </div>

          <div>
            <div style={styles.statusLabelRow}>
              <span style={styles.statusDot(isOnline)} />
              <h3 style={styles.statusText(isOnline)}>
                {isOnline ? "🟢 Network Online" : "🔴 Network Offline"}
              </h3>
            </div>
            <p style={{ margin: "2px 0 0 0", fontSize: 12.5, color: "#546E7A" }}>
              {isOnline
                ? counts.total > 0
                  ? `Internet connection detected. You have ${counts.total} pending offline records ready for manual synchronization.`
                  : "All electronic health records are fully synchronized with MongoDB Cloud."
                : "No internet connection detected. New form entries will automatically be saved into IndexedDB offline storage."}
            </p>
          </div>
        </div>

        <div style={styles.statusRight}>
          <div style={styles.lastSyncPill}>
            <FiClock style={{ color: "#1976D2", marginRight: 6 }} />
            <div>
              <span style={{ fontSize: 10, color: "#78909C", textTransform: "uppercase", fontWeight: 800 }}>
                Last Successful Sync
              </span>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: "#0D47A1" }}>
                {lastSyncTime ? new Date(lastSyncTime).toLocaleString() : "Never Synced"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PENDING CATEGORY BREAKDOWN GRID */}
      <h3 style={styles.sectionTitle}>📂 Pending Synchronization Records ({counts.total})</h3>
      <div style={styles.categoryGrid}>
        {/* Patients */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #1976D2" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#E3F2FD", color: "#1976D2" }}><FiUsers /></div>
            <span style={styles.catBadge}>{counts.patients} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Patients Directory</h4>
          <p style={styles.catSub}>Registered patient dossiers</p>
        </div>

        {/* Maternal */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #C2185B" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#FCE4EC", color: "#C2185B" }}><FiHeart /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#FCE4EC", color: "#C2185B" }}>{counts.maternal} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Maternal Health</h4>
          <p style={styles.catSub}>ANC checkups & high risk cases</p>
        </div>

        {/* Children */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #00ACC1" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#E0F7FA", color: "#00ACC1" }}><FiSmile /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#E0F7FA", color: "#00ACC1" }}>{counts.child} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Child Health Records</h4>
          <p style={styles.catSub}>Infant growth & nutrition logs</p>
        </div>

        {/* Vaccinations */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #7B1FA2" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#F3E5F5", color: "#7B1FA2" }}><FiShield /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#F3E5F5", color: "#7B1FA2" }}>{counts.vaccination} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Vaccinations</h4>
          <p style={styles.catSub}>Immunization tracking records</p>
        </div>

        {/* Home Visits */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #ED6C02" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#FFF3E0", color: "#ED6C02" }}><FiActivity /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#FFF3E0", color: "#ED6C02" }}>{counts.home_visits || 0} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Home Visits</h4>
          <p style={styles.catSub}>Domiciliary checkups & follow-ups</p>
        </div>
      </div>

      {/* PENDING RECORDS QUEUE DETAILS TABLE */}
      <div style={styles.queueCard} className="glass-card">
        <h3 style={styles.queueTitle}>📋 IndexedDB Pending Queue Details</h3>
        {pendingRecordsList.length === 0 ? (
          <div style={styles.emptyQueueBox}>
            <FiCheckCircle style={{ fontSize: 40, color: "#2E7D32", marginBottom: 8 }} />
            <h4 style={{ margin: 0, color: "#2E7D32" }}>IndexedDB Queue is Clean</h4>
            <p style={{ fontSize: 12, color: "#78909C", margin: "4px 0 0 0" }}>All records have been synchronized to MongoDB.</p>
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.trHead}>
                <th style={styles.th}>Local ID</th>
                <th style={styles.th}>Record Title / Patient</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Created Timestamp</th>
                <th style={styles.th}>Sync Status</th>
              </tr>
            </thead>
            <tbody>
              {pendingRecordsList.map((rec) => (
                <tr key={rec.localId} style={styles.trRow}>
                  <td style={{ ...styles.td, fontWeight: 700, color: "#1976D2" }}>{rec.localId}</td>
                  <td style={styles.td}>{rec.patientName || rec.title}</td>
                  <td style={styles.td}>
                    <span style={styles.catPill}>{rec.category}</span>
                  </td>
                  <td style={styles.td}>{new Date(rec.createdAt).toLocaleString()}</td>
                  <td style={styles.td}>
                    <span style={styles.pendingBadge}>{rec.syncStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* REAL-TIME PROGRESS DIALOG MODAL */}
      {isSyncing && (
        <div style={styles.modalOverlay}>
          <div style={styles.progressModal} className="animate-slide-up">
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0D47A1", margin: "0 0 12px 0" }}>
              ⏳ Synchronizing Records...
            </h3>

            <p style={{ fontSize: 13, color: "#455A64", margin: "0 0 16px 0" }}>
              Uploading item {syncProgress.current} of {syncProgress.total}: <strong>{syncProgress.currentRecordName}</strong>
            </p>

            {/* PROGRESS BAR */}
            <div style={styles.progressBarOuter}>
              <div style={{ ...styles.progressBarInner, width: `${syncProgress.percent}%` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 800, color: "#1976D2", marginTop: 6 }}>
              <span>{syncProgress.category?.toUpperCase()}</span>
              <span>{syncProgress.percent}% Complete</span>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <button style={styles.cancelBtn} onClick={handleCancelSync}>
                Cancel Sync
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETION SUMMARY MODAL */}
      {completionSummary && (
        <div style={styles.modalOverlay}>
          <div style={styles.summaryModal} className="animate-slide-up">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#2E7D32", margin: 0 }}>
                🎉 Synchronization Completed
              </h3>
              <button style={styles.closeBtn} onClick={() => setCompletionSummary(null)}><FiX /></button>
            </div>

            <div style={styles.summaryBox}>
              <div style={styles.summaryRow}>
                <span>Patients Synced:</span>
                <strong>{completionSummary.categorySummary.patients || 0}</strong>
              </div>
              <div style={styles.summaryRow}>
                <span>Maternal Records Synced:</span>
                <strong>{completionSummary.categorySummary.maternal || 0}</strong>
              </div>
              <div style={styles.summaryRow}>
                <span>Child Records Synced:</span>
                <strong>{completionSummary.categorySummary.child || 0}</strong>
              </div>
              <div style={styles.summaryRow}>
                <span>Vaccinations Synced:</span>
                <strong>{completionSummary.categorySummary.vaccination || 0}</strong>
              </div>
              <div style={styles.summaryRow}>
                <span>Failed Records:</span>
                <strong style={{ color: completionSummary.failedCount > 0 ? "#D32F2F" : "#2E7D32" }}>
                  {completionSummary.failedCount}
                </strong>
              </div>
              <div style={styles.summaryRow}>
                <span>Last Sync Timestamp:</span>
                <strong>{new Date(completionSummary.lastSyncTime).toLocaleString()}</strong>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <button style={styles.syncNowBtn} onClick={() => setCompletionSummary(null)}>
                Done & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "32px",
    backgroundColor: "#F4F8FC",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  },
  backBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
    marginBottom: "8px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    fontSize: "22px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  subtitle: {
    fontSize: "12.5px",
    color: "#546E7A",
    margin: "4px 0 0 0",
  },
  headerActions: {
    display: "flex",
    gap: "10px",
  },
  refreshBtn: {
    padding: "10px 16px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  syncNowBtn: {
    padding: "10px 20px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 4px 14px rgba(25, 118, 210, 0.25)",
  },
  statusHeaderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(13, 71, 161, 0.06)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  },
  statusLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  statusIconCircle: (isOnline) => ({
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    backgroundColor: isOnline ? "#E8F5E9" : "#FFEBEE",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  statusLabelRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  statusDot: (isOnline) => ({
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: isOnline ? "#2E7D32" : "#D32F2F",
  }),
  statusText: (isOnline) => ({
    fontSize: "16px",
    fontWeight: "800",
    color: isOnline ? "#2E7D32" : "#D32F2F",
    margin: 0,
  }),
  statusRight: {
    display: "flex",
    gap: "12px",
  },
  lastSyncPill: {
    backgroundColor: "#F4F8FC",
    padding: "10px 16px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#0D47A1",
    marginBottom: "16px",
  },
  categoryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  catCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "0 4px 16px rgba(13, 71, 161, 0.05)",
  },
  catHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  catIcon: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  catBadge: {
    fontSize: "11px",
    fontWeight: "800",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    padding: "3px 8px",
    borderRadius: "10px",
  },
  catTitle: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  catSub: {
    fontSize: "11.5px",
    color: "#78909C",
    margin: 0,
  },
  queueCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(13, 71, 161, 0.06)",
  },
  queueTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 16px 0",
  },
  emptyQueueBox: {
    textAlign: "center",
    padding: "32px 16px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px",
  },
  trHead: {
    backgroundColor: "#F4F8FC",
    borderBottom: "2px solid #E0E0E0",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "11.5px",
    fontWeight: "800",
    color: "#0D47A1",
    textTransform: "uppercase",
  },
  trRow: {
    borderBottom: "1px solid #ECEFF1",
  },
  td: {
    padding: "12px 16px",
    color: "#37474F",
  },
  catPill: {
    fontSize: "11px",
    fontWeight: "800",
    backgroundColor: "#ECEFF1",
    color: "#455A64",
    padding: "2px 8px",
    borderRadius: "8px",
    textTransform: "capitalize",
  },
  pendingBadge: {
    fontSize: "11px",
    fontWeight: "800",
    backgroundColor: "#FFF3E0",
    color: "#E65100",
    padding: "2px 8px",
    borderRadius: "8px",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(13, 71, 161, 0.4)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1100,
  },
  progressModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "28px",
    width: "90%",
    maxWidth: "460px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
  progressBarOuter: {
    width: "100%",
    height: "12px",
    backgroundColor: "#ECEFF1",
    borderRadius: "6px",
    overflow: "hidden",
  },
  progressBarInner: {
    height: "100%",
    backgroundColor: "#1976D2",
    transition: "width 0.25s ease",
  },
  cancelBtn: {
    padding: "8px 16px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#D32F2F",
    fontWeight: "700",
    fontSize: "12.5px",
    cursor: "pointer",
  },
  summaryModal: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "28px",
    width: "90%",
    maxWidth: "480px",
    boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  },
  closeBtn: {
    background: "none",
    border: "none",
    fontSize: "20px",
    color: "#78909C",
    cursor: "pointer",
  },
  summaryBox: {
    backgroundColor: "#F4F8FC",
    borderRadius: "12px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
    color: "#455A64",
  },
};

export default SyncDashboardScreen;
