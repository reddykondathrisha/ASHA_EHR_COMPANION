import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import AppLayout from "../components/ui/AppLayout";
import Toast from "../components/ui/Toast";
import ConfirmModal from "../components/reports/ConfirmModal";
import Loader from "../components/ui/Loader";
import Button from "../components/ui/Button";

// AI Module Components
import AiHeader from "../components/ai/AiHeader";
import AiStatCards from "../components/ai/AiStatCards";
import AiAlertsPanel from "../components/ai/AiAlertsPanel";
import AiRiskCalculatorModal from "../components/ai/AiRiskCalculatorModal";
import AiRiskReportModal from "../components/ai/AiRiskReportModal";
import AiRiskTable from "../components/ai/AiRiskTable";
import AiCharts from "../components/ai/AiCharts";

import {
  normalizeRiskLevel,
  getUniqueAssessments,
  isPregnancyRiskRecord,
  isChildMalnutritionRiskRecord,
  isAnemiaRiskRecord,
  isHypertensionRiskRecord,
  isDiabetesRiskRecord,
} from "../utils/aiRiskHelpers";

const AIHealthPredictionScreen = () => {
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Single Source of Truth for Real MongoDB Assessment Records
  const [riskAssessments, setRiskAssessments] = useState([]);
  const [patientsList, setPatientsList] = useState([]);

  // Toast Notification State
  const [toast, setToast] = useState({ message: "", type: "info" });
  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Modals Control
  const [calculatorModalOpen, setCalculatorModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, record: null });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  // 1. Fetch Real MongoDB Risk Assessments from FastAPI
  const loadRiskAssessments = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setError(null);
      const authConfig = getAuthHeaders();

      const [predRes, patRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/risk-predictions/${workerId}`, authConfig),
        axios.get(`${API_BASE_URL}/patients/${workerId}`, authConfig),
      ]);

      if (predRes.status === "fulfilled") {
        const rawData = predRes.value.data;
        console.log("REAL RISK ASSESSMENTS:", rawData);
        const records = Array.isArray(rawData)
          ? rawData
          : rawData?.data || rawData?.records || [];
        setRiskAssessments(records);
      } else {
        console.error("API error fetching risk predictions:", predRes.reason);
        setError("Unable to load AI risk assessments. Please check the FastAPI backend connection.");
        setRiskAssessments([]);
      }

      if (patRes.status === "fulfilled" && Array.isArray(patRes.value.data)) {
        setPatientsList(patRes.value.data);
      } else {
        setPatientsList([]);
      }
    } catch (err) {
      console.error("Error fetching AI risk data:", err);
      setError("Unable to load AI risk assessments. Please check the FastAPI backend connection.");
      setRiskAssessments([]);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [workerId]);

  useEffect(() => {
    loadRiskAssessments();
  }, [loadRiskAssessments]);

  // Unique Assessments array deduplicated cleanly by MongoDB _id / assessment composite key
  const uniqueAssessments = useMemo(() => {
    return getUniqueAssessments(riskAssessments);
  }, [riskAssessments]);

  // Unique Villages List generated dynamically from real records only
  const villagesList = useMemo(() => {
    const set = new Set();
    uniqueAssessments.forEach((item) => {
      if (item.village && typeof item.village === "string" && item.village.trim() !== "") {
        set.add(item.village.trim());
      }
    });
    return Array.from(set).sort();
  }, [uniqueAssessments]);

  // Calculate Dashboard Summary Metrics dynamically from live uniqueAssessments state
  const metrics = useMemo(() => {
    let lowRisk = 0;
    let moderateRisk = 0;
    let highRisk = 0;
    let maternalRisk = 0;
    let childRisk = 0;
    let anemiaRisk = 0;
    let htnRisk = 0;
    let diabetesRisk = 0;

    uniqueAssessments.forEach((item) => {
      const level = normalizeRiskLevel(item);
      if (level === "HIGH") highRisk++;
      else if (level === "MEDIUM") moderateRisk++;
      else lowRisk++;

      if (isPregnancyRiskRecord(item)) maternalRisk++;
      if (isChildMalnutritionRiskRecord(item)) childRisk++;
      if (isAnemiaRiskRecord(item)) anemiaRisk++;
      if (isHypertensionRiskRecord(item)) htnRisk++;
      if (isDiabetesRiskRecord(item)) diabetesRisk++;
    });

    return {
      totalAnalyzed: uniqueAssessments.length,
      lowRisk,
      moderateRisk,
      highRisk,
      maternalRisk,
      childRisk,
      anemiaRisk,
      htnRisk,
      diabetesRisk,
    };
  }, [uniqueAssessments]);

  const [tableKey, setTableKey] = useState(0);

  // Handler: Full Manual Refresh for AI Data, Cards, Charts, Search & Filters
  const handleRefreshAll = async () => {
    try {
      await loadRiskAssessments();
      setTableKey((prevKey) => prevKey + 1);
      showToast("AI data refreshed successfully.", "success");
    } catch (err) {
      console.error("Refresh error:", err);
      showToast("Failed to refresh AI data.", "error");
    }
  };

  // Handler: Run Full Risk Assessment across Registries
  const handleRunFullAssessment = async () => {
    try {
      setIsRefreshing(true);
      await axios.post(`${API_BASE_URL}/run-full-risk-assessment`, {
        workerId,
      });

      showToast("AI Risk Assessment Completed Successfully.", "success");
      await loadRiskAssessments();
    } catch (err) {
      console.error("AI full assessment error:", err);
      showToast("Failed to run full AI risk assessment.", "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Handler: Run Single Patient AI Risk Calculation
  const handleCalculateRisk = async (formData) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/predict-risk`, {
        ...formData,
        workerId,
      });

      showToast("AI Risk Assessment Completed Successfully.", "success");

      // Auto-open detailed report modal for newly calculated assessment
      if (res.data.assessment) {
        const newRecord = {
          ...formData,
          _id: res.data.id,
          assessment: res.data.assessment,
          overallScore: res.data.assessment.overallScore,
          overallLevel: res.data.assessment.overallLevel,
        };
        setSelectedRecord(newRecord);
        setReportModalOpen(true);
      }

      await loadRiskAssessments();
    } catch (err) {
      console.error("AI prediction error:", err);
      showToast("Failed to calculate AI risk assessment.", "error");
      throw err;
    }
  };

  // Handler: Delete Risk Prediction Entry
  const confirmDeleteRecord = async () => {
    if (!deleteConfirm.record) return;
    const recordId = deleteConfirm.record._id || deleteConfirm.record.id;

    try {
      await axios.delete(`${API_BASE_URL}/delete-risk-prediction/${recordId}`);
      showToast("Risk Prediction Record Deleted", "success");
      setDeleteConfirm({ show: false, record: null });
      await loadRiskAssessments();
    } catch (err) {
      console.error("Delete error:", err);
      showToast("Failed to delete risk prediction record.", "error");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <Loader text="Initializing Clinical AI Health Prediction Engine..." />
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

      <ConfirmModal
        show={deleteConfirm.show}
        title="Delete Risk Assessment Record"
        message={`Are you sure you want to delete the AI risk prediction assessment for "${deleteConfirm.record?.patientName || deleteConfirm.record?.name || "Patient"}"?`}
        onConfirm={confirmDeleteRecord}
        onCancel={() => setDeleteConfirm({ show: false, record: null })}
      />

      {/* Header */}
      <AiHeader
        workerId={workerId}
        onRunRiskAssessment={handleRunFullAssessment}
        onOpenCalculator={() => setCalculatorModalOpen(true)}
        onRefresh={handleRefreshAll}
        isRefreshing={isRefreshing}
      />

      {error ? (
        <div style={styles.errorContainer}>
          <h3 style={styles.errorTitle}>Connection Error</h3>
          <p style={styles.errorMessage}>{error}</p>
          <Button variant="primary" size="md" onClick={handleRefreshAll}>
            Retry / Refresh Connection
          </Button>
        </div>
      ) : (
        <>
          {/* 9 KPI Stat Cards */}
          <AiStatCards metrics={metrics} />

          {/* Urgent Clinical Risk Alerts Banner */}
          <AiAlertsPanel
            predictions={uniqueAssessments}
            onSelectRecord={(rec) => {
              setSelectedRecord(rec);
              setReportModalOpen(true);
            }}
          />

          {/* Analytics Charts */}
          <AiCharts predictions={uniqueAssessments} villagesList={villagesList} />

          {/* AI Risk Prediction Registry Table */}
          <AiRiskTable
            key={tableKey}
            predictions={uniqueAssessments}
            villagesList={villagesList}
            onOpenReportModal={(rec) => {
              setSelectedRecord(rec);
              setReportModalOpen(true);
            }}
            onOpenDeleteModal={(rec) => {
              setDeleteConfirm({ show: true, record: rec });
            }}
          />
        </>
      )}

      {/* AI Risk Calculator Form Modal */}
      <AiRiskCalculatorModal
        show={calculatorModalOpen}
        onClose={() => setCalculatorModalOpen(false)}
        onCalculate={handleCalculateRisk}
        patientsList={patientsList}
      />

      {/* AI Patient Risk Report Modal */}
      <AiRiskReportModal
        show={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        record={selectedRecord}
        workerId={workerId}
      />
    </AppLayout>
  );
};

const styles = {
  errorContainer: {
    backgroundColor: "#FFEBEE",
    border: "1.5px solid #FFCDD2",
    borderRadius: "12px",
    padding: "32px",
    textAlign: "center",
    marginBottom: "24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  errorTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#C62828",
    margin: 0,
  },
  errorMessage: {
    fontSize: "14px",
    color: "#37474F",
    margin: 0,
  },
};

export default AIHealthPredictionScreen;
