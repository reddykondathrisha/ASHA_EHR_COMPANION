import React, { useState, useEffect, useRef, useCallback } from "react";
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
  FiFolder,
  FiArrowLeft,
  FiX,
} from "react-icons/fi";
import Toast from "../components/ui/Toast";
import SyncIndicator from "../components/ui/SyncIndicator";
import {
  getPendingCount,
  getPendingRecords,
  getLastSyncTime,
} from "../services/indexedDBService";
import { syncAll } from "../services/syncService";

function SyncStatusScreen() {
  const navigate = useNavigate();

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [counts, setCounts] = useState({
    patients: 0,
    maternal: 0,
    children: 0,
    vaccinations: 0,
    prescriptions: 0,
    lab_tests: 0,
    reports: 0,
    total: 0,
  });
  const [pendingQueue, setPendingQueue] = useState([]);
  const [lastSyncTime, setLastSyncTimeState] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync Progress State
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState({
    current: 0,
    total: 0,
    percent: 0,
    currentName: "",
    category: "",
  });
  const syncCancelledRef = useRef(false);

  // Completion Summary State
  const [summaryData, setSummaryData] = useState(null);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setIsOnline(navigator.onLine);
      const c = await getPendingCount();
      setCounts(c);
      const recs = await getPendingRecords(null);
      setPendingQueue(recs);
      const lst = await getLastSyncTime();
      setLastSyncTimeState(lst);
    } catch (err) {
      console.error("Error loading Sync Status Dashboard:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();

    const handleOnline = () => {
      setIsOnline(true);
      loadDashboardData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      loadDashboardData();
    };

    const handleQueueChange = () => {
      loadDashboardData();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("offline-queue-updated", handleQueueChange);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("offline-queue-updated", handleQueueChange);
    };
  }, [loadDashboardData]);

  // MANUAL SYNC HANDLER
  const handleSyncNow = async () => {
    if (!navigator.onLine) {
      setToast({ message: "No Internet Connection. Aborted.", type: "error" });
      return;
    }

    if (counts.total === 0) {
      setToast({ message: "All electronic records are already synced!", type: "success" });
      return;
    }

    setIsSyncing(true);
    syncCancelledRef.current = false;
    setSyncProgress({ current: 0, total: counts.total, percent: 0, currentName: "Starting...", category: "" });

    try {
      const summary = await syncAll(
        (current, total, item) => {
          const percent = Math.round((current / total) * 100);
          const name = item.patientName || item.motherName || item.childName || item.title || "Record";
          const cat = item.collection || item.category || "patients";
          setSyncProgress({
            current,
            total,
            percent,
            currentName: name,
            category: cat,
          });
        },
        () => syncCancelledRef.current
      );

      setSummaryData(summary);
      await loadDashboardData();
    } catch (err) {
      console.error("Manual sync failed:", err);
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

  const formatSyncDate = (isoString) => {
    if (!isoString) return { date: "Never Synced", time: "" };
    try {
      const d = new Date(isoString);
      const dateStr = d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
      const timeStr = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
      return { date: dateStr, time: timeStr };
    } catch (e) {
      return { date: String(isoString), time: "" };
    }
  };

  const formattedLastSync = formatSyncDate(lastSyncTime);

  return (
    <div style={styles.container}>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <button style={styles.backBtn} onClick={() => navigate("/dashboard")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Dashboard
          </button>
          <h2 style={styles.title}>🔄 Offline Synchronization Dashboard</h2>
          <p style={styles.subtitle}>ANMOL, DHIS2, CommCare & OpenMRS Healthcare Standard</p>
        </div>

        <div style={styles.headerRight}>
          <SyncIndicator />
          <button style={styles.refreshBtn} onClick={loadDashboardData} disabled={loading}>
            <FiRefreshCw className={loading ? "spin-animation" : ""} style={{ marginRight: 6 }} /> Refresh Status
          </button>
          <button
            style={{
              ...styles.syncNowBtn,
              backgroundColor: !isOnline || counts.total === 0 ? "#B0BEC5" : "#1976D2",
              cursor: !isOnline || counts.total === 0 ? "not-allowed" : "pointer",
            }}
            onClick={handleSyncNow}
            disabled={!isOnline || counts.total === 0 || isSyncing}
          >
            <FiRefreshCw style={{ marginRight: 6 }} /> Sync Now ({counts.total})
          </button>
        </div>
      </div>

      {/* NETWORK CONNECTION STATUS CARD */}
      <div style={styles.statusCard} className="glass-card">
        <div style={styles.statusLeft}>
          <div style={styles.iconCircle(isOnline)}>
            {isOnline ? <FiWifi style={{ fontSize: 24, color: "#2E7D32" }} /> : <FiWifiOff style={{ fontSize: 24, color: "#D32F2F" }} />}
          </div>
          <div>
            <div style={styles.statusBadgeRow}>
              <span style={styles.statusDot(isOnline)} />
              <h3 style={styles.statusTitle(isOnline)}>
                {isOnline ? "Network Online" : "Network Offline"}
              </h3>
            </div>
            <p style={styles.statusDesc}>
              {isOnline
                ? counts.total > 0
                  ? `Internet connection is active. ${counts.total} pending records are waiting in IndexedDB for manual or automatic synchronization.`
                  : "All electronic health records are fully synchronized with MongoDB Cloud database."
                : "Working in Offline Mode. All new form entries are safely saved in local HTML5 IndexedDB storage."}
            </p>
          </div>
        </div>

        <div style={styles.statusRight}>
          <div style={styles.lastSyncPill}>
            <FiClock style={{ color: "#1976D2", marginRight: 8 }} />
            <div>
              <span style={{ fontSize: 10, color: "#78909C", textTransform: "uppercase", fontWeight: 800 }}>
                Last Successful Sync
              </span>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#0D47A1" }}>
                {formattedLastSync.date}
                {formattedLastSync.time && (
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#2E7D32", marginTop: 2 }}>
                    {formattedLastSync.time}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PENDING CATEGORIES BREAKDOWN GRID */}
      <h3 style={styles.sectionHeading}>📂 Pending Synchronization Breakdown ({counts.total})</h3>
      <div style={styles.categoryGrid}>
        {/* Patients */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #1976D2" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#E3F2FD", color: "#1976D2" }}><FiUsers /></div>
            <span style={styles.catBadge}>{counts.patients} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Patients Directory</h4>
          <p style={styles.catSub}>General registration records</p>
        </div>

        {/* Maternal */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #C2185B" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#FCE4EC", color: "#C2185B" }}><FiHeart /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#FCE4EC", color: "#C2185B" }}>{counts.maternal} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Maternal Health</h4>
          <p style={styles.catSub}>ANC checkup & pregnancy logs</p>
        </div>

        {/* Children */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #00ACC1" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#E0F7FA", color: "#00ACC1" }}><FiSmile /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#E0F7FA", color: "#00ACC1" }}>{counts.children} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Children Health</h4>
          <p style={styles.catSub}>Infant nutrition & growth logs</p>
        </div>

        {/* Vaccinations */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #7B1FA2" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#F3E5F5", color: "#7B1FA2" }}><FiShield /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#F3E5F5", color: "#7B1FA2" }}>{counts.vaccinations} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Vaccinations</h4>
          <p style={styles.catSub}>Immunization tracking entries</p>
        </div>

        {/* Prescriptions */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #2E7D32" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#E8F5E9", color: "#2E7D32" }}><FiFileText /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>{counts.prescriptions} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Prescriptions</h4>
          <p style={styles.catSub}>Dosage & medical refills</p>
        </div>

        {/* Lab Tests */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #ED6C02" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#FFF3E0", color: "#ED6C02" }}><FiActivity /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#FFF3E0", color: "#ED6C02" }}>{counts.lab_tests} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Lab Diagnostics</h4>
          <p style={styles.catSub}>Hb & blood sugar test results</p>
        </div>

        {/* Reports */}
        <div style={{ ...styles.catCard, borderLeft: "4px solid #455A64" }} className="glass-card">
          <div style={styles.catHeader}>
            <div style={{ ...styles.catIcon, backgroundColor: "#ECEFF1", color: "#455A64" }}><FiFolder /></div>
            <span style={{ ...styles.catBadge, backgroundColor: "#ECEFF1", color: "#455A64" }}>{counts.reports} Pending</span>
          </div>
          <h4 style={styles.catTitle}>Reports</h4>
          <p style={styles.catSub}>Aggregated monthly reports</p>
        </div>
      </div>

      {/* INDEXEDDB QUEUE TABLE */}
      <div style={styles.queueCard} className="glass-card">
        <h3 style={styles.sectionHeading}>📋 IndexedDB Pending Queue Details</h3>
        {pendingQueue.length === 0 ? (
          <div style={styles.emptyBox}>
            <FiCheckCircle style={{ fontSize: 44, color: "#2E7D32", marginBottom: 8 }} />
            <h4 style={{ margin: 0, color: "#2E7D32" }}>All Records Synchronized</h4>
            <p style={{ fontSize: 12.5, color: "#78909C", margin: "4px 0 0 0" }}>IndexedDB object store queue is clean.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.trHead}>
                  <th style={styles.th}>Local ID</th>
                  <th style={styles.th}>Record Title / Patient</th>
                  <th style={styles.th}>Collection</th>
                  <th style={styles.th}>Created Timestamp</th>
                  <th style={styles.th}>Sync Status</th>
                </tr>
              </thead>
              <tbody>
                {pendingQueue.map((rec) => (
                  <tr key={rec.localId} style={styles.trRow}>
                    <td style={{ ...styles.td, fontWeight: 700, color: "#1976D2" }}>{rec.localId}</td>
                    <td style={styles.td}>{rec.patientName || rec.motherName || rec.childName || rec.title || "Record"}</td>
                    <td style={styles.td}>
                      <span style={styles.catTag}>{rec.collection || rec.category || "patients"}</span>
                    </td>
                    <td style={styles.td}>{new Date(rec.createdAt).toLocaleString()}</td>
                    <td style={styles.td}>
                      <span style={styles.pendingBadge}>{rec.syncStatus || "Pending"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* REAL-TIME PROGRESS DIALOG MODAL */}
      {isSyncing && (
        <div style={styles.modalOverlay}>
          <div style={styles.progressModal} className="animate-slide-up">
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0D47A1", margin: "0 0 12px 0" }}>
              ⏳ Synchronizing...
            </h3>

            <p style={{ fontSize: 13, color: "#455A64", margin: "0 0 16px 0" }}>
              Uploading {syncProgress.category?.toUpperCase()} {syncProgress.current} of {syncProgress.total}: <strong>{syncProgress.currentName}</strong>
            </p>

            <div style={styles.progressBarOuter}>
              <div style={{ ...styles.progressBarInner, width: `${syncProgress.percent}%` }} />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 800, color: "#1976D2", marginTop: 8 }}>
              <span>Category: {syncProgress.category?.toUpperCase()}</span>
              <span>{syncProgress.percent}% Completed</span>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <button style={styles.cancelBtn} onClick={handleCancelSync}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETION SUMMARY MODAL */}
      {summaryData && (
        <div style={styles.modalOverlay}>
          <div style={styles.summaryModal} className="animate-slide-up">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#2E7D32", margin: 0 }}>
                🎉 Synchronization Completed
              </h3>
              <button style={styles.closeBtn} onClick={() => setSummaryData(null)}><FiX /></button>
            </div>

            <div style={styles.summaryBox}>
              <div style={styles.summaryRow}><span>Patients Synced:</span><strong>{summaryData.categorySummary.patients || 0}</strong></div>
              <div style={styles.summaryRow}><span>Maternal Synced:</span><strong>{summaryData.categorySummary.maternal || 0}</strong></div>
              <div style={styles.summaryRow}><span>Children Synced:</span><strong>{summaryData.categorySummary.children || 0}</strong></div>
              <div style={styles.summaryRow}><span>Vaccinations Synced:</span><strong>{summaryData.categorySummary.vaccinations || 0}</strong></div>
              <div style={styles.summaryRow}><span>Prescriptions Synced:</span><strong>{summaryData.categorySummary.prescriptions || 0}</strong></div>
              <div style={styles.summaryRow}><span>Lab Tests Synced:</span><strong>{summaryData.categorySummary.lab_tests || 0}</strong></div>
              <div style={styles.summaryRow}><span>Reports Synced:</span><strong>{summaryData.categorySummary.reports || 0}</strong></div>
              <div style={styles.summaryRow}>
                <span>Failed Records:</span>
                <strong style={{ color: summaryData.failedCount > 0 ? "#D32F2F" : "#2E7D32" }}>
                  {summaryData.failedCount}
                </strong>
              </div>
              <div style={styles.summaryRow}>
                <span>Last Sync Time:</span>
                <strong>{new Date(summaryData.lastSyncTime).toLocaleString()}</strong>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <button style={styles.syncNowBtn} onClick={() => setSummaryData(null)}>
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
  headerRight: {
    display: "flex",
    alignItems: "center",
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
  statusCard: {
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
  iconCircle: (isOnline) => ({
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    backgroundColor: isOnline ? "#E8F5E9" : "#FFEBEE",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  statusBadgeRow: {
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
  statusTitle: (isOnline) => ({
    fontSize: "16px",
    fontWeight: "800",
    color: isOnline ? "#2E7D32" : "#D32F2F",
    margin: 0,
  }),
  statusDesc: {
    margin: "2px 0 0 0",
    fontSize: "12.5px",
    color: "#546E7A",
  },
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
  sectionHeading: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#0D47A1",
    marginBottom: "16px",
  },
  categoryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
    marginBottom: "24px",
  },
  catCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "16px",
    boxShadow: "0 4px 16px rgba(13, 71, 161, 0.05)",
  },
  catHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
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
    padding: "2px 8px",
    borderRadius: "10px",
  },
  catTitle: {
    fontSize: "13.5px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  catSub: {
    fontSize: "11px",
    color: "#78909C",
    margin: 0,
  },
  queueCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 4px 16px rgba(13, 71, 161, 0.06)",
  },
  emptyBox: {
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
  catTag: {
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

export default SyncStatusScreen;
