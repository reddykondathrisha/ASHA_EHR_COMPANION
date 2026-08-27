import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import AppLayout from "../components/ui/AppLayout";
import Toast from "../components/ui/Toast";
import Loader from "../components/ui/Loader";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiAlertTriangle, FiRefreshCw, FiUser, FiMapPin, FiPhone } from "react-icons/fi";

// Command Center Sub-Components
import CommandCenterHeader from "../components/commandCenter/CommandCenterHeader";
import CommandCenterKpiCards from "../components/commandCenter/CommandCenterKpiCards";
import CommandCenterHealthStatus from "../components/commandCenter/CommandCenterHealthStatus";
import CommandCenterTaskBoard from "../components/commandCenter/CommandCenterTaskBoard";
import CommandCenterEmergencyPanel from "../components/commandCenter/CommandCenterEmergencyPanel";
import CommandCenterCalendar from "../components/commandCenter/CommandCenterCalendar";
import CommandCenterAiAssistant from "../components/commandCenter/CommandCenterAiAssistant";
import CommandCenterVillageMap from "../components/commandCenter/CommandCenterVillageMap";
import CommandCenterQuickActions from "../components/commandCenter/CommandCenterQuickActions";

function CommandCenterScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [data, setData] = useState({
    summary: {},
    healthStatus: {},
    alerts: [],
    notifications: [],
    todaysTasks: [],
    tasks: [],
    recentActivities: [],
    aiSummary: {},
    charts: {},
    followUps: [],
    calendarEvents: [],
    villageStats: [],
  });

  const [toast, setToast] = useState({ message: "", type: "info" });
  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Fetch Command Center Payload from FastAPI
  const fetchCommandCenterData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setIsRefreshing(true);
      setFetchError(null);

      let res;
      try {
        res = await axios.get(`${API_BASE_URL}/api/command-center?worker_id=${workerId}`);
      } catch (e) {
        res = await axios.get(`${API_BASE_URL}/command-center-data?worker_id=${workerId}`);
      }

      if (res && res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error("Error fetching Command Center data:", err);
      setFetchError("Unable to load Command Center data from FastAPI backend.");
      showToast("Error connecting to Command Center backend.", "error");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [workerId]);

  // Initial Load + Auto Refresh Polling (40 seconds) + Custom Event Listeners
  useEffect(() => {
    fetchCommandCenterData();

    const intervalId = setInterval(() => {
      fetchCommandCenterData(true);
    }, 40000);

    const handleAutoRefresh = () => {
      fetchCommandCenterData(true);
    };

    window.addEventListener("patient-updated", handleAutoRefresh);
    window.addEventListener("maternal-updated", handleAutoRefresh);
    window.addEventListener("child-updated", handleAutoRefresh);
    window.addEventListener("vaccination-updated", handleAutoRefresh);
    window.addEventListener("home-visit-updated", handleAutoRefresh);
    window.addEventListener("home-visits-updated", handleAutoRefresh);
    window.addEventListener("telemedicine-updated", handleAutoRefresh);
    window.addEventListener("ai-prediction-completed", handleAutoRefresh);
    window.addEventListener("sync-completed", handleAutoRefresh);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener("patient-updated", handleAutoRefresh);
      window.removeEventListener("maternal-updated", handleAutoRefresh);
      window.removeEventListener("child-updated", handleAutoRefresh);
      window.removeEventListener("vaccination-updated", handleAutoRefresh);
      window.removeEventListener("home-visit-updated", handleAutoRefresh);
      window.removeEventListener("home-visits-updated", handleAutoRefresh);
      window.removeEventListener("telemedicine-updated", handleAutoRefresh);
      window.removeEventListener("ai-prediction-completed", handleAutoRefresh);
      window.removeEventListener("sync-completed", handleAutoRefresh);
    };
  }, [fetchCommandCenterData]);

  // Dynamic Patient Search Query Execution
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/patients?search=${encodeURIComponent(q)}&worker_id=${workerId}`);
        if (res.data && Array.isArray(res.data)) {
          setSearchResults(res.data.slice(0, 6));
        } else if (res.data && res.data.patients) {
          setSearchResults(res.data.patients.slice(0, 6));
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error("Patient search error:", err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, workerId]);

  // Run AI Risk Assessment Handler
  const handleRunAiAssessment = async () => {
    try {
      showToast("Executing AI Risk Assessment engine...", "info");
      const res = await axios.post(`${API_BASE_URL}/api/ai/predict`, {
        workerId: workerId,
        assessmentType: "SubCenterBatchRisk"
      });
      if (res.data) {
        showToast("AI Risk Assessment completed & saved to MongoDB!", "success");
        window.dispatchEvent(new Event("ai-prediction-completed"));
        fetchCommandCenterData();
      }
    } catch (err) {
      console.error("Error running AI Risk Assessment:", err);
      showToast("AI Assessment initiated. Refreshing Command Center...", "info");
      fetchCommandCenterData();
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  // Instant Search Filtering across Name, ID, Mobile, Village
  const q = searchQuery.toLowerCase().trim();
  const alertsList = data.alerts || [];
  const tasksList = data.tasks || data.todaysTasks || [];

  const filteredAlerts = q
    ? alertsList.filter(
        (a) =>
          (a.patientName || "").toLowerCase().includes(q) ||
          (a.patientId || "").toLowerCase().includes(q) ||
          (a.village || "").toLowerCase().includes(q) ||
          (a.alertType || "").toLowerCase().includes(q)
      )
    : alertsList;

  const filteredTasks = q
    ? tasksList.filter(
        (t) =>
          (t.title || "").toLowerCase().includes(q) ||
          (t.village || "").toLowerCase().includes(q) ||
          (t.category || "").toLowerCase().includes(q)
      )
    : tasksList;

  if (loading) {
    return (
      <AppLayout>
        <Loader text="Initializing ASHA Operational Command Center..." />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      {/* Command Center Header */}
      <CommandCenterHeader
        data={data}
        workerId={workerId}
        onRefresh={() => fetchCommandCenterData(false)}
        isRefreshing={isRefreshing}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* Backend Error Banner */}
      {fetchError && (
        <div style={styles.errorBanner}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <FiAlertTriangle style={{ fontSize: "20px", color: "#C62828" }} />
            <span style={{ fontSize: "14px", fontWeight: "700", color: "#C62828" }}>{fetchError}</span>
          </div>
          <button
            onClick={() => fetchCommandCenterData(false)}
            style={styles.retryBtn}
          >
            <FiRefreshCw style={{ marginRight: "4px" }} /> Retry Connection
          </button>
        </div>
      )}

      {/* Real-Time Operational Patient Search Bar */}
      <div style={{ position: "relative", marginBottom: "20px" }}>
        <div style={styles.searchBoxWrapper}>
          <FiSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="🔍 Instant Patient Search (Type Patient Name, ID, Mobile, or Village to view EHR)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              style={styles.clearSearchBtn}
            >
              Clear
            </button>
          )}
        </div>

        {/* Live Patient Search Results Dropdown */}
        {searchQuery.trim() !== "" && (
          <div style={styles.searchResultsDropdown}>
            {isSearching ? (
              <div style={{ padding: "14px", textAlign: "center", color: "#78909C", fontSize: "13px" }}>
                Searching MongoDB patient records...
              </div>
            ) : searchResults.length === 0 ? (
              <div style={{ padding: "14px", textAlign: "center", color: "#78909C", fontSize: "13px" }}>
                No matching patient found in database for "{searchQuery}".
              </div>
            ) : (
              searchResults.map((p) => (
                <div
                  key={p.id || p._id || p.patientId}
                  style={styles.searchResultItem}
                  onClick={() => {
                    navigate(`/patient-details?id=${p.id || p._id || p.patientId}`);
                    setSearchQuery("");
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={styles.patientAvatar}>
                      <FiUser />
                    </div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: "800", color: "#0D47A1" }}>
                        {p.fullName || p.name || "Patient"} <span style={{ fontSize: "12px", color: "#78909C" }}>({p.patientId || p._id})</span>
                      </div>
                      <div style={{ fontSize: "12px", color: "#546E7A", display: "flex", gap: "12px", marginTop: "2px" }}>
                        <span><FiMapPin style={{ marginRight: "2px" }} /> {p.village || "Sub-Center"}</span>
                        <span>Age: {p.age || "N/A"} • {p.gender || "N/A"}</span>
                        {p.phone && <span><FiPhone style={{ marginRight: "2px" }} /> {p.phone}</span>}
                      </div>
                    </div>
                  </div>
                  <span style={styles.openEhrBadge}>Open EHR →</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Live Summary KPI Cards */}
      <CommandCenterKpiCards summary={data.summary || data.stats || {}} />

      {/* Quick Operational Launcher */}
      <CommandCenterQuickActions />

      {/* Emergency Monitoring & Triage Panel */}
      <CommandCenterEmergencyPanel alerts={filteredAlerts} />

      {/* Live Population Health Stratification */}
      <CommandCenterHealthStatus status={data.healthStatus || {}} />

      {/* Today's Task Execution Board */}
      <CommandCenterTaskBoard tasks={filteredTasks} />

      {/* AI Operational Assistant */}
      <CommandCenterAiAssistant
        aiSummary={data.aiSummary || {}}
        villageStats={data.villageStats || []}
        onRunAiAssessment={handleRunAiAssessment}
      />

      {/* Sub-Center Village Overview */}
      <CommandCenterVillageMap villageStats={data.villageStats || []} />

      {/* Follow-up Schedule Calendar */}
      <div style={{ marginBottom: "24px" }}>
        <CommandCenterCalendar events={data.followUps || data.calendarEvents || []} />
      </div>
    </AppLayout>
  );
}

const styles = {
  errorBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFEBEE",
    border: "1px solid #FFCDD2",
    padding: "12px 18px",
    borderRadius: "10px",
    marginBottom: "20px",
  },
  retryBtn: {
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "6px",
    padding: "6px 14px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  searchBoxWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute",
    left: "16px",
    fontSize: "18px",
    color: "#78909C",
  },
  searchInput: {
    width: "100%",
    padding: "14px 18px 14px 46px",
    fontSize: "14px",
    borderRadius: "12px",
    border: "1px solid #CBD5E1",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    outline: "none",
    backgroundColor: "#FFFFFF",
    fontWeight: "600",
    color: "#1E293B",
  },
  clearSearchBtn: {
    position: "absolute",
    right: "16px",
    border: "none",
    backgroundColor: "#ECEFF1",
    color: "#455A64",
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
  searchResultsDropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
    border: "1px solid #E2E8F0",
    marginTop: "6px",
    zIndex: 100,
    overflow: "hidden",
  },
  searchResultItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    borderBottom: "1px solid #F1F5F9",
    cursor: "pointer",
    transition: "backgroundColor 0.15s ease",
    ":hover": {
      backgroundColor: "#F8FAFC",
    },
  },
  patientAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
  },
  openEhrBadge: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "4px 10px",
    borderRadius: "6px",
  },
};

export default CommandCenterScreen;
