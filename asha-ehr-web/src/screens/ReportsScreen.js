import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import AppLayout from "../components/ui/AppLayout";
import ReportHeader from "../components/reports/ReportHeader";
import StatCards from "../components/reports/StatCards";
import ReportCharts from "../components/reports/ReportCharts";
import ReportTables from "../components/reports/ReportTables";
import SkeletonLoader from "../components/reports/SkeletonLoader";
import Toast from "../components/reports/Toast";
import ConfirmModal from "../components/reports/ConfirmModal";
import { API_BASE_URL } from "../config";

const API = API_BASE_URL;

const ReportsScreen = () => {
  const workerId = localStorage.getItem("workerId") || "ASH-1001";

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Raw Real Datasets from MongoDB
  const [patients, setPatients] = useState([]);
  const [maternal, setMaternal] = useState([]);
  const [children, setChildren] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [riskPredictions, setRiskPredictions] = useState([]);
  const [consultations, setConsultations] = useState([]);

  // Filter States
  const [dateRange, setDateRange] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("all");
  const [selectedGender, setSelectedGender] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Toast & Modal States
  const [toast, setToast] = useState({ message: "", type: "info" });
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Fetch Master Aggregated Reports Data from FastAPI + MongoDB
  const fetchReports = useCallback(async (showFeedback = false) => {
    if (showFeedback) setIsRefreshing(true);

    try {
      let masterRes;
      try {
        masterRes = await axios.get(`${API}/reports-master-data`);
      } catch (err) {
        masterRes = await axios.get(`${API}/reports-master-data/${workerId}`);
      }

      if (masterRes && masterRes.data) {
        const data = masterRes.data;
        setPatients(Array.isArray(data.patients) ? data.patients : []);
        setMaternal(Array.isArray(data.maternal) ? data.maternal : []);
        setChildren(Array.isArray(data.children) ? data.children : []);
        setVaccinations(Array.isArray(data.vaccinations) ? data.vaccinations : []);
        setRiskPredictions(Array.isArray(data.riskPredictions) ? data.riskPredictions : []);
        setConsultations(Array.isArray(data.consultations) ? data.consultations : []);
      } else {
        // Fallback to parallel individual endpoint fetching
        const [patientRes, maternalRes, childRes, consultRes] = await Promise.allSettled([
          axios.get(`${API}/patients`),
          axios.get(`${API}/maternal`),
          axios.get(`${API}/children`),
          axios.get(`${API}/consultations`),
        ]);

        let pData = [];
        if (patientRes.status === "fulfilled") {
          if (Array.isArray(patientRes.value.data)) {
            pData = patientRes.value.data;
          } else if (patientRes.value.data && Array.isArray(patientRes.value.data.patients)) {
            pData = patientRes.value.data.patients;
          }
        }
        setPatients(pData);
        setMaternal(maternalRes.status === "fulfilled" && Array.isArray(maternalRes.value.data) ? maternalRes.value.data : []);
        setChildren(childRes.status === "fulfilled" && Array.isArray(childRes.value.data) ? childRes.value.data : []);
        setConsultations(consultRes.status === "fulfilled" && Array.isArray(consultRes.value.data) ? consultRes.value.data : []);
      }

      if (showFeedback) {
        showToast("Live MongoDB analytics refreshed successfully!", "success");
      }
    } catch (error) {
      console.error("Error fetching report data from MongoDB:", error);
      showToast("Unable to load reports from server. Please check backend connection.", "error");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [workerId]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Extract unique Villages for Filter dropdown
  const villagesList = useMemo(() => {
    const allVillages = [
      ...patients.map((p) => p.village),
      ...maternal.map((m) => m.village),
      ...children.map((c) => c.village),
    ].filter(Boolean);
    return [...new Set(allVillages)].sort();
  }, [patients, maternal, children]);

  // Helper date filter logic
  const isDateInFilter = useCallback((dateStr) => {
    if (!dateStr || dateRange === "all") return true;
    const recordDate = new Date(dateStr);
    if (isNaN(recordDate.getTime())) return true;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dateRange === "today") {
      const recDay = new Date(recordDate);
      recDay.setHours(0, 0, 0, 0);
      return recDay.getTime() === today.getTime();
    }

    if (dateRange === "7days") {
      const past7 = new Date(today);
      past7.setDate(past7.getDate() - 7);
      return recordDate >= past7;
    }

    if (dateRange === "30days") {
      const past30 = new Date(today);
      past30.setDate(past30.getDate() - 30);
      return recordDate >= past30;
    }

    if (dateRange === "thisMonth") {
      return recordDate.getMonth() === today.getMonth() && recordDate.getFullYear() === today.getFullYear();
    }

    if (dateRange === "custom" && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      return recordDate >= start && recordDate <= end;
    }

    return true;
  }, [dateRange, startDate, endDate]);

  // Filtered Patients
  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      if (!isDateInFilter(p.createdAt)) return false;
      if (selectedVillage !== "all" && p.village !== selectedVillage) return false;
      if (selectedGender !== "all" && p.gender?.trim().toLowerCase() !== selectedGender.toLowerCase()) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (p.patientName || p.fullName || p.name || "").toLowerCase();
        const pId = (p.patientId || p._id || "").toLowerCase();
        const village = (p.village || "").toLowerCase();
        const phone = (p.phone || p.mobile || p.contact || "").toLowerCase();
        if (!name.includes(q) && !pId.includes(q) && !village.includes(q) && !phone.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [patients, isDateInFilter, selectedVillage, selectedGender, searchQuery]);

  // Filtered Maternal
  const filteredMaternal = useMemo(() => {
    return maternal.filter((m) => {
      if (!isDateInFilter(m.createdAt)) return false;
      if (selectedVillage !== "all" && m.village !== selectedVillage) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (m.motherName || m.fullName || m.name || "").toLowerCase();
        const mId = (m.maternalId || m.patientId || m._id || "").toLowerCase();
        const village = (m.village || "").toLowerCase();
        const phone = (m.phone || m.contact || "").toLowerCase();
        if (!name.includes(q) && !mId.includes(q) && !village.includes(q) && !phone.includes(q)) return false;
      }
      return true;
    });
  }, [maternal, isDateInFilter, selectedVillage, searchQuery]);

  // Filtered Children
  const filteredChildren = useMemo(() => {
    return children.filter((c) => {
      if (!isDateInFilter(c.createdAt)) return false;
      if (selectedVillage !== "all" && c.village !== selectedVillage) return false;
      if (selectedGender !== "all" && c.gender?.trim().toLowerCase() !== selectedGender.toLowerCase()) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (c.childName || c.fullName || c.name || "").toLowerCase();
        const cId = (c.childId || c.patientId || c._id || "").toLowerCase();
        const mother = (c.motherName || "").toLowerCase();
        const village = (c.village || "").toLowerCase();
        if (!name.includes(q) && !cId.includes(q) && !mother.includes(q) && !village.includes(q)) return false;
      }
      return true;
    });
  }, [children, isDateInFilter, selectedVillage, selectedGender, searchQuery]);

  // Filtered Consultations
  const filteredConsultations = useMemo(() => {
    return consultations.filter((cs) => {
      if (!isDateInFilter(cs.createdAt)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (cs.patientName || "").toLowerCase();
        const cId = (cs.consultationId || cs.patientId || cs._id || "").toLowerCase();
        const doctor = (cs.doctorName || cs.doctor || "").toLowerCase();
        const symptoms = (cs.symptoms || "").toLowerCase();
        if (!name.includes(q) && !cId.includes(q) && !doctor.includes(q) && !symptoms.includes(q)) return false;
      }
      return true;
    });
  }, [consultations, isDateInFilter, searchQuery]);

  // Filtered Vaccinations
  const filteredVaccinations = useMemo(() => {
    return vaccinations.filter((v) => isDateInFilter(v.createdAt));
  }, [vaccinations, isDateInFilter]);

  // Filtered Risk Predictions
  const filteredRiskPredictions = useMemo(() => {
    return riskPredictions.filter((r) => isDateInFilter(r.createdAt));
  }, [riskPredictions, isDateInFilter]);

  // Compute 13 LIVE KPI Stat Cards
  const stats = useMemo(() => {
    const totalPatients = filteredPatients.length;
    const malePatients = filteredPatients.filter((p) => p.gender?.trim().toLowerCase() === "male").length;
    const femalePatients = filteredPatients.filter((p) => p.gender?.trim().toLowerCase() === "female").length;

    const totalMaternal = filteredPatients.filter((p) => {
      const g = (p.gender || "").trim().toLowerCase();
      if (g !== "female") return false;
      const status = (p.pregnancyStatus || "").trim().toLowerCase();
      const isPreg = p.isPregnant === true || p.isPregnant === "true" || String(p.isPregnant).toLowerCase() === "true";
      return status === "pregnant" || isPreg;
    }).length;
    const highRiskMaternal = filteredMaternal.filter((m) => m.highRisk === true || m.highRisk === "true" || m.riskLevel === "High").length;

    const totalChildren = filteredChildren.length;
    const malnourishedCount = filteredChildren.filter(
      (c) => c.nutritionStatus && c.nutritionStatus !== "Normal" && c.nutritionStatus !== "Good"
    ).length;

    const completedVaccines =
      filteredVaccinations.filter((v) => v.status === "Completed" || v.vaccinationStatus === "Completed").length ||
      filteredChildren.filter((c) => c.vaccinationStatus === "Completed").length;

    const pendingVaccines =
      filteredVaccinations.filter((v) => v.status === "Pending" || v.status === "Due" || v.status === "Overdue" || v.vaccinationStatus === "Pending").length ||
      filteredChildren.filter((c) => c.vaccinationStatus === "Pending").length;

    const aiHighRiskCount =
      filteredRiskPredictions.filter((r) => r.riskLevel === "High" || r.riskPrediction === "High").length ||
      filteredPatients.filter((p) => p.riskLevel === "High" || p.riskPrediction === "High").length;

    const totalConsultations = filteredConsultations.length;

    const todayStr = new Date().toISOString().split("T")[0];
    const todayVisits =
      filteredPatients.filter((p) => p.createdAt && p.createdAt.startsWith(todayStr)).length +
      filteredConsultations.filter((c) => c.createdAt && c.createdAt.startsWith(todayStr)).length;

    const emergencyCount = filteredConsultations.filter(
      (c) => c.emergency === true || c.emergency === "true" || c.status === "Urgent" || c.consultationStatus === "Urgent"
    ).length;

    return {
      totalPatients,
      malePatients,
      femalePatients,
      totalMaternal,
      highRiskMaternal,
      totalChildren,
      malnourishedCount,
      pendingVaccines,
      completedVaccines,
      aiHighRiskCount,
      totalConsultations,
      todayVisits,
      emergencyCount,
      totalVillages: new Set([
        ...filteredPatients.map((p) => p.village),
        ...filteredMaternal.map((m) => m.village),
        ...filteredChildren.map((c) => c.village),
      ].filter(Boolean)).size,
    };
  }, [filteredPatients, filteredMaternal, filteredChildren, filteredConsultations, filteredVaccinations, filteredRiskPredictions]);

  // Compute 9 Dynamic Chart Datasets
  // 1. Patient Growth Trend (Cumulative)
  const patientGrowthData = useMemo(() => {
    if (!filteredPatients.length) return [];
    const dateMap = {};
    const sorted = [...filteredPatients].sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    sorted.forEach((p) => {
      const d = p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "Recent";
      dateMap[d] = (dateMap[d] || 0) + 1;
    });

    let runningTotal = 0;
    return Object.keys(dateMap).map((date) => {
      runningTotal += dateMap[date];
      return { date, patients: runningTotal };
    });
  }, [filteredPatients]);

  // 2. Monthly Registrations
  const monthlyRegistrations = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthCounts = {};
    months.forEach((m) => (monthCounts[m] = 0));

    filteredPatients.forEach((p) => {
      if (p.createdAt) {
        const m = new Date(p.createdAt).toLocaleString("en-US", { month: "short" });
        if (monthCounts[m] !== undefined) monthCounts[m] += 1;
      }
    });
    return months.map((month) => ({ month, registrations: monthCounts[month] }));
  }, [filteredPatients]);

  // 3. Maternal Risk Distribution
  const maternalStats = useMemo(() => {
    const highRisk = filteredMaternal.filter((m) => m.highRisk === true || m.highRisk === "true" || m.riskLevel === "High").length;
    const normal = Math.max(0, filteredMaternal.length - highRisk);
    return [
      { name: "High Risk", value: highRisk },
      { name: "Normal Pregnancy", value: normal },
    ];
  }, [filteredMaternal]);

  // 4. Child Nutrition Status
  const childNutritionData = useMemo(() => {
    const normal = filteredChildren.filter((c) => c.nutritionStatus === "Normal" || c.nutritionStatus === "Good" || !c.nutritionStatus).length;
    const moderate = filteredChildren.filter((c) => c.nutritionStatus === "Moderate" || c.nutritionStatus === "MAM").length;
    const severe = filteredChildren.filter((c) => c.nutritionStatus === "Severe" || c.nutritionStatus === "SAM").length;
    return [
      { name: "Normal", value: normal },
      { name: "Moderate", value: moderate },
      { name: "Severe", value: severe },
    ];
  }, [filteredChildren]);

  // 5. Village-wise Patient Distribution
  const villageData = useMemo(() => {
    const villageCounts = {};
    filteredPatients.forEach((p) => {
      const v = p.village || "Unassigned";
      villageCounts[v] = (villageCounts[v] || 0) + 1;
    });
    return Object.keys(villageCounts).map((village) => ({ village, patients: villageCounts[village] }));
  }, [filteredPatients]);

  // 6. Gender Distribution
  const genderData = useMemo(() => {
    return [
      { name: "Male", value: stats.malePatients },
      { name: "Female", value: stats.femalePatients },
    ];
  }, [stats]);

  // 7. Telemedicine Statistics by Type
  const telemedicineStats = useMemo(() => {
    const video = filteredConsultations.filter((c) => (c.consultationType || "").includes("Video")).length;
    const voice = filteredConsultations.filter((c) => (c.consultationType || "").includes("Voice") || (c.consultationType || "").includes("Audio")).length;
    const chat = filteredConsultations.filter((c) => (c.consultationType || "").includes("Chat")).length;
    const inPerson = filteredConsultations.filter((c) => (c.consultationType || "").includes("In-Person")).length;

    return [
      { name: "Video Call", value: video },
      { name: "Voice Call", value: voice },
      { name: "Chat Support", value: chat },
      { name: "In-Person Clinic", value: inPerson },
    ];
  }, [filteredConsultations]);

  // 8. AI Risk Assessment Distribution
  const aiRiskData = useMemo(() => {
    const high = filteredPatients.filter((p) => p.riskLevel === "High").length || stats.aiHighRiskCount;
    const moderate = filteredPatients.filter((p) => p.riskLevel === "Moderate").length;
    const low = Math.max(0, filteredPatients.length - (high + moderate));

    return [
      { name: "High Risk", value: high },
      { name: "Moderate Risk", value: moderate },
      { name: "Low Risk", value: low },
    ];
  }, [filteredPatients, stats.aiHighRiskCount]);

  // 9. Immunization Coverage
  const immunizationData = useMemo(() => {
    const completed = stats.completedVaccines;
    const pending = stats.pendingVaccines;
    const overdue = filteredVaccinations.filter((v) => v.status === "Overdue").length;

    return [
      { name: "Completed", value: completed },
      { name: "Pending", value: pending },
      { name: "Overdue", value: overdue },
    ];
  }, [stats, filteredVaccinations]);

  // Handlers for PDF, Excel, CSV, and Print
  const handleExportPDF = () => {
    setModalConfig({
      isOpen: true,
      title: "Generate Live PDF Report",
      message: "Do you want to export the comprehensive PDF Executive Report for the currently selected filters?",
      onConfirm: async () => {
        try {
          showToast("Generating PDF Report from live backend database...", "info");
          const token = localStorage.getItem("token") || localStorage.getItem("authToken");
          const params = new URLSearchParams();
          if (workerId) params.append("worker_id", workerId);
          if (selectedVillage) params.append("village", selectedVillage);
          const res = await axios.get(`${API}/reports/pdf?${params.toString()}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            responseType: "blob",
          });
          const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
          const link = document.createElement("a");
          link.href = url;
          const dateStr = new Date().toISOString().split("T")[0];
          link.setAttribute("download", `ASHA_EHR_Health_Summary_${dateStr}.pdf`);
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(url);
          showToast("PDF report generated successfully from live MongoDB data!", "success");
        } catch (err) {
          console.error(err);
          showToast("Unable to generate PDF report. Please check backend connection.", "error");
        }
      },
    });
  };

  const handleExportExcel = async () => {
    try {
      showToast("Generating Excel Workbook from live backend database...", "info");
      const token = localStorage.getItem("token") || localStorage.getItem("authToken");
      const params = new URLSearchParams();
      if (workerId) params.append("worker_id", workerId);
      if (selectedVillage) params.append("village", selectedVillage);
      const res = await axios.get(`${API}/reports/excel?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
      );
      const link = document.createElement("a");
      link.href = url;
      const dateStr = new Date().toISOString().split("T")[0];
      link.setAttribute("download", `ASHA_EHR_Data_Register_${dateStr}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("Excel workbook exported with live multi-sheet data!", "success");
    } catch (err) {
      console.error(err);
      showToast("Unable to export Excel file. Please check backend connection.", "error");
    }
  };

  const handleExportCSV = async () => {
    try {
      showToast("Generating CSV Data Export from live backend database...", "info");
      const token = localStorage.getItem("token") || localStorage.getItem("authToken");
      const params = new URLSearchParams();
      if (workerId) params.append("worker_id", workerId);
      if (selectedVillage) params.append("village", selectedVillage);
      const res = await axios.get(`${API}/reports/csv?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "text/csv;charset=utf-8;" }));
      const link = document.createElement("a");
      link.href = url;
      const dateStr = new Date().toISOString().split("T")[0];
      link.setAttribute("download", `ASHA_EHR_Field_Data_${dateStr}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("CSV report exported with live UTF-8 field data!", "success");
    } catch (err) {
      console.error(err);
      showToast("Unable to export CSV file. Please check backend connection.", "error");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <AppLayout>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />

      <ConfirmModal
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={modalConfig.onConfirm}
        onClose={() => setModalConfig((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Embedded Print CSS */}
      <style>{`
        @media print {
          body { background: #FFF !important; }
          .no-print, nav, header, button { display: none !important; }
          .print-header { display: block !important; margin-bottom: 20px; }
          .page-content { padding: 0 !important; width: 100% !important; }
        }
      `}</style>

      {/* Header & Filter Control Bar */}
      <ReportHeader
        workerId={workerId}
        dateRange={dateRange}
        setDateRange={setDateRange}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        selectedVillage={selectedVillage}
        setSelectedVillage={setSelectedVillage}
        selectedGender={selectedGender}
        setSelectedGender={setSelectedGender}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        villagesList={villagesList}
        onRefresh={() => fetchReports(true)}
        onExportPDF={handleExportPDF}
        onExportExcel={handleExportExcel}
        onExportCSV={handleExportCSV}
        onPrint={handlePrint}
        isRefreshing={isRefreshing}
      />

      {/* Printable Header ONLY visible during window.print() */}
      <div className="print-header" style={{ display: "none" }}>
        <h1 style={{ color: "#1976D2", margin: 0 }}>ASHA EHR COMPANION - HEALTHCARE ANALYTICS REPORT</h1>
        <p style={{ color: "#555" }}>Worker ID: {workerId} | Generated: {new Date().toLocaleString()}</p>
        <hr />
      </div>

      {/* 13 Live Dashboard KPI Stat Cards */}
      <StatCards stats={stats} />

      {/* Empty State Check */}
      {filteredPatients.length === 0 && filteredMaternal.length === 0 && filteredChildren.length === 0 && filteredConsultations.length === 0 ? (
        <div style={styles.emptyCard}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔍</div>
          <h2 style={{ color: "#0D47A1", margin: "0 0 8px 0" }}>No Matching Records Found</h2>
          <p style={{ color: "#607D8B", margin: "0 0 20px 0" }}>
            No patient, maternal, child, or consultation records match your currently selected filters.
          </p>
          <button
            style={styles.resetBtn}
            onClick={() => {
              setDateRange("all");
              setSelectedVillage("all");
              setSelectedGender("all");
              setSearchQuery("");
            }}
          >
            Clear Filters & View All Data
          </button>
        </div>
      ) : (
        <>
          {/* 9 Dynamic Recharts Visualizations */}
          <ReportCharts
            patientGrowthData={patientGrowthData}
            monthlyRegistrations={monthlyRegistrations}
            maternalStats={maternalStats}
            childNutritionData={childNutritionData}
            villageData={villageData}
            genderData={genderData}
            telemedicineStats={telemedicineStats}
            aiRiskData={aiRiskData}
            immunizationData={immunizationData}
          />

          {/* 4 Interactive Paginated Data Tables */}
          <ReportTables
            patients={filteredPatients}
            consultations={filteredConsultations}
            maternal={filteredMaternal}
            children={filteredChildren}
          />
        </>
      )}
    </AppLayout>
  );
};

const styles = {
  emptyCard: {
    background: "#FFFFFF",
    borderRadius: "14px",
    padding: "48px 24px",
    textAlign: "center",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    margin: "30px 0",
  },
  resetBtn: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    border: "none",
    padding: "10px 20px",
    fontSize: "14px",
    fontWeight: "600",
    borderRadius: "8px",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.25)",
  },
};

export default ReportsScreen;
