import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import AppLayout from "../components/ui/AppLayout";
import Toast from "../components/ui/Toast";
import Loader from "../components/ui/Loader";

// Analytics Sub-Components
import AnalyticsHeader from "../components/analytics/AnalyticsHeader";
import AnalyticsKpiCards from "../components/analytics/AnalyticsKpiCards";
import AnalyticsFilterBar from "../components/analytics/AnalyticsFilterBar";
import AnalyticsChartsGrid from "../components/analytics/AnalyticsChartsGrid";
import AnalyticsHeatmap from "../components/analytics/AnalyticsHeatmap";
import AnalyticsAiInsights from "../components/analytics/AnalyticsAiInsights";
import AnalyticsActivityFeed from "../components/analytics/AnalyticsActivityFeed";
import AnalyticsAlertsPanel from "../components/analytics/AnalyticsAlertsPanel";

function AnalyticsScreen() {
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [analyticsData, setAnalyticsData] = useState({
    summary: {},
    monthlyTrend: [],
    villageStats: [],
    raw: {},
  });

  const [filters, setFilters] = useState({
    district: "all",
    village: "all",
    gender: "all",
    pregnancyStatus: "all",
    riskLevel: "all",
    dateRange: "all",
  });

  const [toast, setToast] = useState({ message: "", type: "info" });
  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Fetch Master Analytics Payload
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const res = await axios.get(`${API_BASE_URL}/analytics-dashboard-data?worker_id=${workerId}`);
      if (res.data) {
        setAnalyticsData(res.data);
      }
    } catch (err) {
      console.error("Error fetching analytics data:", err);
      showToast("Error connecting to analytics server.", "error");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [workerId]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  const handleResetFilters = () => {
    setFilters({
      district: "all",
      village: "all",
      gender: "all",
      pregnancyStatus: "all",
      riskLevel: "all",
      dateRange: "all",
    });
    showToast("Analytics filters reset.", "info");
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

  if (loading) {
    return (
      <AppLayout>
        <Loader text="Initializing Master Healthcare Analytics Dashboard..." />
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

      {/* Header */}
      <AnalyticsHeader
        data={analyticsData}
        workerId={workerId}
        onRefresh={fetchAnalyticsData}
        isRefreshing={isRefreshing}
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* 10 Executive Animated KPI Cards */}
      <AnalyticsKpiCards summary={analyticsData.summary} />

      {/* Interactive Population & Clinical Filters */}
      <AnalyticsFilterBar
        filters={filters}
        setFilters={setFilters}
        onResetFilters={handleResetFilters}
        villagesList={
          analyticsData.villageStats?.map((v) => v.village) || [
            "Sakibanda",
            "Rampur",
            "Navgaon",
            "Prempur",
          ]
        }
      />

      {/* 12 Interactive Chart.js Visualizers */}
      <AnalyticsChartsGrid data={analyticsData} />

      {/* Village Health Overview & Heatmap */}
      <AnalyticsHeatmap villageStats={analyticsData.villageStats} />

      {/* AI Population Health Insights & Performance Score */}
      <AnalyticsAiInsights summary={analyticsData.summary} />

      {/* Bottom Side-by-Side: Activity Stream & Critical System Alerts */}
      <div style={styles.bottomGrid}>
        <AnalyticsActivityFeed />
        <AnalyticsAlertsPanel />
      </div>
    </AppLayout>
  );
}

const styles = {
  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },
};

export default AnalyticsScreen;