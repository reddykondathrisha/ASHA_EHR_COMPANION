import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import AppLayout from "../components/ui/AppLayout";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import GlobalSearchBar from "../components/dashboard/GlobalSearchBar";
import SummaryCard from "../components/dashboard/SummaryCard";
import QuickActionCard from "../components/dashboard/QuickActionCard";
import ModuleSummaryCards from "../components/dashboard/ModuleSummaryCards";
import AIHealthInsights from "../components/dashboard/AIHealthInsights";
import FollowUpCard from "../components/dashboard/FollowUpCard";
import ActivityTimeline from "../components/dashboard/ActivityTimeline";
import NotificationCard from "../components/dashboard/NotificationCard";
import ChartCard from "../components/dashboard/ChartCard";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";
import Toast from "../components/ui/Toast";
import { getTodayLocalDateStr } from "../utils/dateUtils";
import { useRealtimeSync } from "../hooks/useRealtimeSync";

function DashboardScreen() {
  const [workerId, setWorkerId] = useState(localStorage.getItem("workerId") || "");
  const [workerName, setWorkerName] = useState(localStorage.getItem("fullName") || "ASHA Worker");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState(false);
  const [patients, setPatients] = useState([]);
  const [mothers, setMothers] = useState([]);
  const [children, setChildren] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [homeVisits, setHomeVisits] = useState([]);

  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const [dashApiData, setDashApiData] = useState(null);

  // Concurrent Data Loading
  const fetchDashboardData = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else if (!dashApiData) setLoading(true);
      setFetchError(false);

      const targetWorkerId = localStorage.getItem("workerId") || workerId || "ASH-1001";

      const token = localStorage.getItem("token");
      const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const [patRes, matRes, childRes, teleRes, hvRes, dashRes, meRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/patients/${targetWorkerId}`, authConfig),
        axios.get(`${API_BASE_URL}/maternal/${targetWorkerId}`, authConfig),
        axios.get(`${API_BASE_URL}/children/${targetWorkerId}`, authConfig),
        axios.get(`${API_BASE_URL}/consultations/${targetWorkerId}`, authConfig),
        axios.get(`${API_BASE_URL}/home-visits/${targetWorkerId}`, authConfig),
        axios.get(`${API_BASE_URL}/api/dashboard?worker_id=${targetWorkerId}`, authConfig),
        axios.get(`${API_BASE_URL}/me`, authConfig),
      ]);

      setPatients(patRes.status === "fulfilled" && Array.isArray(patRes.value.data) ? patRes.value.data : []);
      setMothers(matRes.status === "fulfilled" && Array.isArray(matRes.value.data) ? matRes.value.data : []);
      setChildren(childRes.status === "fulfilled" && Array.isArray(childRes.value.data) ? childRes.value.data : []);
      setConsultations(teleRes.status === "fulfilled" && Array.isArray(teleRes.value.data) ? teleRes.value.data : []);
      setHomeVisits(hvRes.status === "fulfilled" && Array.isArray(hvRes.value.data) ? hvRes.value.data : []);

      if (dashRes.status === "fulfilled" && dashRes.value.data) {
        setDashApiData(dashRes.value.data);
      }

      if (meRes.status === "fulfilled" && meRes.value.data) {
        const prof = meRes.value.data;
        if (prof.assignedVillages && Array.isArray(prof.assignedVillages)) {
          localStorage.setItem("assignedVillages", JSON.stringify(prof.assignedVillages));
          if (prof.assignedVillages.length > 0) {
            localStorage.setItem("village", prof.assignedVillages[0]);
          }
        }
        if (prof.fullName || prof.name) {
          localStorage.setItem("fullName", prof.fullName || prof.name);
          setWorkerName(prof.fullName || prof.name);
        }
      }

      if (isManual) {
        setToast({ message: "Dashboard refreshed with latest MongoDB data.", type: "success" });
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
      setFetchError(true);
      setToast({ message: "Unable to load latest dashboard data. Please check backend connection.", type: "error" });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [workerId, dashApiData]);

  // Event Listeners for Module Updates
  useEffect(() => {
    const handleUpdateEvents = () => {
      setWorkerName(localStorage.getItem("fullName") || "ASHA Worker");
      setWorkerId(localStorage.getItem("workerId") || "");
      fetchDashboardData(false);
    };

    const events = [
      "profile-updated",
      "patient-updated",
      "maternal-updated",
      "child-updated",
      "vaccination-updated",
      "telemedicine-updated",
      "home-visit-updated",
      "home-visits-updated",
      "sync-completed"
    ];

    events.forEach(evt => window.addEventListener(evt, handleUpdateEvents));

    return () => {
      events.forEach(evt => window.removeEventListener(evt, handleUpdateEvents));
    };
  }, [fetchDashboardData]);

  // Initial Load + Auto Refresh Polling (Every 45 seconds)
  useEffect(() => {
    fetchDashboardData(false);
  }, [fetchDashboardData]);

  useRealtimeSync(useCallback(() => {
    fetchDashboardData(false);
  }, [fetchDashboardData]));

  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetchDashboardData(false);
    }, 45000);

    return () => clearInterval(pollInterval);
  }, [fetchDashboardData]);

  // Derived Risk Analysis
  const highRiskMothersList = useMemo(
    () => mothers.filter((m) => m.highRisk === true || m.riskLevel === "High"),
    [mothers]
  );

  const vaccinesDueList = useMemo(
    () => [
      ...patients.filter((p) => p.vaccinationStatus === "Pending"),
      ...children.filter((c) => c.vaccinationStatus === "Pending"),
    ],
    [patients, children]
  );

  const todayStr = getTodayLocalDateStr();

  const todaysFollowupsList = useMemo(() => {
    return [
      ...mothers.filter((m) => m.nextAncDate === todayStr),
      ...children.filter((c) => c.nextVaccineDate === todayStr),
      ...homeVisits.filter((h) => h.nextFollowUpDate === todayStr),
      ...consultations.filter((t) => t.appointmentDate === todayStr),
    ];
  }, [mothers, children, homeVisits, consultations, todayStr]);

  const missedVisitsList = useMemo(() => {
    return [
      ...mothers.filter((m) => m.nextAncDate && m.nextAncDate < todayStr),
      ...children.filter((c) => c.nextVaccineDate && c.nextVaccineDate < todayStr),
      ...homeVisits.filter((h) => h.nextFollowUpDate && h.nextFollowUpDate < todayStr && h.followUpStatus !== "Completed"),
    ];
  }, [mothers, children, homeVisits, todayStr]);

  const unreadAlertCount = dashApiData?.alerts
    ? ((dashApiData.alerts.length || 0) + (dashApiData.todaysFollowUpsList?.length || 0))
    : (highRiskMothersList.length + vaccinesDueList.length + missedVisitsList.length);

  return (
    <AppLayout
      unreadNotifs={unreadAlertCount}
      onToggleNotifs={() => setShowNotifications(!showNotifications)}
    >
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <DashboardHeader
        workerId={workerId}
        workerName={workerName}
        unreadCount={unreadAlertCount}
        onToggleNotifications={() => setShowNotifications(!showNotifications)}
        onRefresh={() => fetchDashboardData(true)}
        refreshing={refreshing}
      />

      {fetchError && (
        <div style={styles.errorBanner}>
          <span>⚠️ Unable to load latest dashboard data from FastAPI.</span>
          <button style={styles.retryBtn} onClick={() => fetchDashboardData(true)}>
            Retry Connection
          </button>
        </div>
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <GlobalSearchBar
            patients={patients}
            mothers={mothers}
            children={children}
            consultations={consultations}
          />

          {showNotifications && (
            <NotificationCard
              alerts={dashApiData?.alerts || []}
              highRiskMothers={highRiskMothersList}
              vaccinesDue={vaccinesDueList}
              todaysFollowups={dashApiData?.todaysFollowUpsList || todaysFollowupsList}
              missedVisits={missedVisitsList}
              onCloseDrawer={() => setShowNotifications(false)}
            />
          )}

          <SummaryCard
            stats={dashApiData?.stats || {}}
            totalPatients={dashApiData?.stats?.totalPatients ?? patients.length}
            totalMothers={dashApiData?.stats?.pregnantWomen ?? mothers.length}
            totalChildren={dashApiData?.stats?.childRecords ?? children.length}
            todaysVisits={dashApiData?.stats?.todaysVisits ?? todaysFollowupsList.length}
            telemedicineCount={dashApiData?.stats?.telemedicineConsultations ?? consultations.length}
            highRiskMothers={dashApiData?.stats?.highRiskPregnancies ?? highRiskMothersList.length}
            vaccinationsDue={dashApiData?.stats?.vaccinationsDue ?? vaccinesDueList.length}
            followupsDue={dashApiData?.homeVisits?.overdue ?? missedVisitsList.length}
          />

          <QuickActionCard />

          <ModuleSummaryCards
            maternalSummary={dashApiData?.maternalSummary || {}}
            childSummary={dashApiData?.childSummary || {}}
            vaccinationSummary={dashApiData?.vaccinationSummary || {}}
            aiSummary={dashApiData?.aiSummary || {}}
            telemedicineSummary={dashApiData?.telemedicineSummary || {}}
          />

          <AIHealthInsights
            stats={dashApiData?.stats || {}}
            highRiskMothersCount={dashApiData?.stats?.highRiskPregnancies ?? highRiskMothersList.length}
            totalPatients={dashApiData?.stats?.totalPatients ?? patients.length}
            totalChildren={dashApiData?.stats?.childRecords ?? children.length}
            totalMothers={dashApiData?.stats?.pregnantWomen ?? mothers.length}
            vaccinesDueCount={dashApiData?.stats?.vaccinationsDue ?? vaccinesDueList.length}
          />

          <div style={styles.twoColGrid}>
            <FollowUpCard
              mothers={mothers}
              children={children}
              consultations={consultations}
              todaysFollowUpsList={dashApiData?.todaysFollowUpsList || []}
            />

            <ActivityTimeline
              recentActivities={dashApiData?.recentActivities || []}
              patients={patients}
              mothers={mothers}
              children={children}
              consultations={consultations}
            />
          </div>

          <ChartCard
            charts={dashApiData?.charts || {}}
            patients={patients}
            mothers={mothers}
            children={children}
            consultations={consultations}
          />
        </>
      )}
    </AppLayout>
  );
}

const styles = {
  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
    gap: "20px",
  },
  errorBanner: {
    backgroundColor: "#FEF2F2",
    border: "1px solid #FCA5A5",
    color: "#991B1B",
    padding: "12px 18px",
    borderRadius: "12px",
    marginBottom: "20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "14px",
    fontWeight: "600",
  },
  retryBtn: {
    backgroundColor: "#DC2626",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "6px 14px",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
  },
};

export default DashboardScreen;