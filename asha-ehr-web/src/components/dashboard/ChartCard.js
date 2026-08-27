import React from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Filler,
} from "chart.js";
import { Pie, Bar, Line, Doughnut } from "react-chartjs-2";
import { FiBarChart2 } from "react-icons/fi";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Filler
);

const EmptyChartState = ({ message = "No data available yet" }) => (
  <div
    style={{
      height: "220px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(248, 250, 252, 0.7)",
      borderRadius: "14px",
      border: "1px dashed #CBD5E1",
      color: "#64748B",
      textAlign: "center",
      padding: "20px",
    }}
  >
    <FiBarChart2 style={{ fontSize: 32, color: "#94A3B8", marginBottom: 8 }} />
    <span style={{ fontSize: "13px", fontWeight: "600" }}>{message}</span>
  </div>
);

const ChartCard = ({
  charts = {},
  patients = [],
  mothers = [],
  children = [],
  consultations = [],
}) => {

  // 1. Patient Registration Trend Chart Data
  const trendLabels = charts.registrationTrend?.length
    ? charts.registrationTrend.map((t) => t.month)
    : [];

  const trendCounts = charts.registrationTrend?.length
    ? charts.registrationTrend.map((t) => t.count)
    : [];

  const hasRegistrationData = trendCounts.some((c) => c > 0);

  const monthlyLineData = {
    labels: trendLabels,
    datasets: [
      {
        label: "Patient Registrations",
        data: trendCounts,
        borderColor: "#1976D2",
        backgroundColor: "rgba(25, 118, 210, 0.2)",
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: "#0D47A1",
      },
    ],
  };

  // 2. Gender Distribution
  const maleCount = charts.genderDistribution?.find((g) => g.name === "Male")?.value ?? patients.filter((p) => (p.gender || "").toLowerCase() === "male").length;
  const femaleCount = charts.genderDistribution?.find((g) => g.name === "Female")?.value ?? patients.filter((p) => (p.gender || "").toLowerCase() === "female").length;
  const otherCount = charts.genderDistribution?.find((g) => g.name === "Other")?.value ?? Math.max(0, patients.length - maleCount - femaleCount);

  const hasGenderData = maleCount + femaleCount + otherCount > 0;

  const genderDoughnutData = {
    labels: ["Female", "Male", "Other"],
    datasets: [
      {
        data: [femaleCount, maleCount, otherCount],
        backgroundColor: ["#E91E63", "#1976D2", "#9C27B0"],
        borderWidth: 2,
        borderColor: "#FFFFFF",
      },
    ],
  };

  // 3. Village Distribution
  const villageLabels = charts.villageDistribution?.length
    ? charts.villageDistribution.map((v) => v.village)
    : Array.from(new Set(patients.map((p) => p.village || p.subCenter).filter(Boolean)));

  const villageCounts = charts.villageDistribution?.length
    ? charts.villageDistribution.map((v) => v.count)
    : villageLabels.map((vLabel) => patients.filter((p) => (p.village || p.subCenter) === vLabel).length);

  const hasVillageData = villageCounts.length > 0 && villageCounts.some((c) => c > 0);

  const villageBarData = {
    labels: villageLabels,
    datasets: [
      {
        label: "Patients per Village",
        data: villageCounts,
        backgroundColor: "#00838F",
        borderRadius: 6,
      },
    ],
  };

  // 4. Vaccination Trend
  const vaxCompleted = charts.vaccinationTrend?.find((v) => v.name === "Completed")?.value ?? 0;
  const vaxPending = charts.vaccinationTrend?.find((v) => v.name?.includes("Pending"))?.value ?? 0;

  const hasVaxData = vaxCompleted + vaxPending > 0;

  const vaxDoughnutData = {
    labels: ["Completed", "Pending / Due"],
    datasets: [
      {
        data: [vaxCompleted, vaxPending],
        backgroundColor: ["#2E7D32", "#ED6C02"],
        borderWidth: 2,
        borderColor: "#FFFFFF",
      },
    ],
  };

  // 5. Maternal Health Risk Distribution
  const matLow = charts.maternalHealthDistribution?.find((m) => m.category?.includes("Low"))?.count ?? mothers.filter((m) => !m.highRisk && m.riskLevel !== "High").length;
  const matMod = charts.maternalHealthDistribution?.find((m) => m.category?.includes("Moderate"))?.count ?? 0;
  const matHigh = charts.maternalHealthDistribution?.find((m) => m.category?.includes("High"))?.count ?? mothers.filter((m) => m.highRisk || m.riskLevel === "High").length;

  const hasMaternalRiskData = matLow + matMod + matHigh > 0;

  const maternalRiskData = {
    labels: ["Low Risk (Normal)", "Moderate Risk", "High Risk"],
    datasets: [
      {
        label: "Maternal Cases",
        data: [matLow, matMod, matHigh],
        backgroundColor: ["#1976D2", "#ED6C02", "#D32F2F"],
        borderRadius: 6,
      },
    ],
  };

  // 6. Child Nutrition Status Breakdown
  const normChild = charts.childNutritionDistribution?.find((c) => c.status?.includes("Normal"))?.count ?? children.filter((c) => c.nutritionStatus === "Normal").length;
  const mamChild = charts.childNutritionDistribution?.find((c) => c.status?.includes("MAM"))?.count ?? children.filter((c) => c.nutritionStatus === "MAM").length;
  const samChild = charts.childNutritionDistribution?.find((c) => c.status?.includes("SAM"))?.count ?? children.filter((c) => c.nutritionStatus === "SAM").length;

  const hasChildNutritionData = normChild + mamChild + samChild > 0;

  const childNutritionPieData = {
    labels: ["Normal Growth", "MAM (Moderate)", "SAM (Severe)"],
    datasets: [
      {
        data: [normChild, mamChild, samChild],
        backgroundColor: ["#2E7D32", "#ED6C02", "#D32F2F"],
        borderWidth: 2,
        borderColor: "#FFFFFF",
      },
    ],
  };

  // 7. AI Health Risk Distribution
  const lowAi = charts.aiRiskDistribution?.find((a) => a.level?.includes("Low"))?.count ?? 0;
  const medAi = charts.aiRiskDistribution?.find((a) => a.level?.includes("Medium"))?.count ?? 0;
  const highAi = charts.aiRiskDistribution?.find((a) => a.level?.includes("High"))?.count ?? 0;

  const hasAiRiskData = lowAi + medAi + highAi > 0;

  const aiRiskBarData = {
    labels: ["Low AI Risk", "Medium AI Risk", "High AI Risk"],
    datasets: [
      {
        label: "AI Predictive Patients",
        data: [lowAi, medAi, highAi],
        backgroundColor: ["#43A047", "#FB8C00", "#E53935"],
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 16,
          font: { size: 12, weight: "700", family: "Segoe UI" },
          color: "#37474F",
        },
      },
      tooltip: {
        backgroundColor: "rgba(13, 71, 161, 0.9)",
        titleFont: { size: 13, weight: "bold" },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: "600" }, color: "#78909C" },
      },
      y: {
        grid: { color: "rgba(236, 239, 241, 0.8)" },
        ticks: { font: { size: 11, weight: "600" }, color: "#78909C" },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 16,
          font: { size: 12, weight: "700" },
          color: "#37474F",
        },
      },
    },
  };

  return (
    <div style={styles.container} className="no-print animate-fade-in">
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>📈 Healthcare Analytics & Demographic Visualizations</h2>
          <span style={styles.subtext}>Interactive, commercial-grade metrics powered by Chart.js</span>
        </div>
      </div>

      <div style={styles.grid}>
        {/* Chart 1: Monthly Registrations */}
        <div style={styles.chartCard} className="glass-card">
          <h3 style={styles.chartTitle}>Monthly Patient Registration Trend</h3>
          {hasRegistrationData ? (
            <div style={styles.chartWrapper}>
              <Line data={monthlyLineData} options={chartOptions} />
            </div>
          ) : (
            <EmptyChartState message="No registration data available yet." />
          )}
        </div>

        {/* Chart 2: Child Nutrition Breakdown */}
        <div style={styles.chartCard} className="glass-card">
          <h3 style={styles.chartTitle}>Child Nutrition Classification</h3>
          {hasChildNutritionData ? (
            <div style={styles.pieWrapper}>
              <Pie data={childNutritionPieData} options={pieOptions} />
            </div>
          ) : (
            <EmptyChartState message="No child nutrition data available yet." />
          )}
        </div>

        {/* Chart 3: Maternal Health Risk */}
        <div style={styles.chartCard} className="glass-card">
          <h3 style={styles.chartTitle}>Maternal Health Risk Distribution</h3>
          {hasMaternalRiskData ? (
            <div style={styles.chartWrapper}>
              <Bar data={maternalRiskData} options={chartOptions} />
            </div>
          ) : (
            <EmptyChartState message="No maternal health risk data available yet." />
          )}
        </div>

        {/* Chart 4: Gender Distribution */}
        <div style={styles.chartCard} className="glass-card">
          <h3 style={styles.chartTitle}>Patient Gender Breakdown</h3>
          {hasGenderData ? (
            <div style={styles.pieWrapper}>
              <Doughnut data={genderDoughnutData} options={pieOptions} />
            </div>
          ) : (
            <EmptyChartState message="No gender breakdown data available yet." />
          )}
        </div>

        {/* Chart 5: Village Distribution */}
        <div style={styles.chartCard} className="glass-card">
          <h3 style={styles.chartTitle}>Village-wise Patient Distribution</h3>
          {hasVillageData ? (
            <div style={styles.chartWrapper}>
              <Bar data={villageBarData} options={chartOptions} />
            </div>
          ) : (
            <EmptyChartState message="No village distribution data available yet." />
          )}
        </div>

        {/* Chart 6: Vaccination Trend */}
        <div style={styles.chartCard} className="glass-card">
          <h3 style={styles.chartTitle}>Immunization Status Breakdown</h3>
          {hasVaxData ? (
            <div style={styles.pieWrapper}>
              <Doughnut data={vaxDoughnutData} options={pieOptions} />
            </div>
          ) : (
            <EmptyChartState message="No immunization data available yet." />
          )}
        </div>

        {/* Chart 7: AI Health Risk Distribution */}
        <div style={styles.chartCard} className="glass-card">
          <h3 style={styles.chartTitle}>AI Health Risk Stratification</h3>
          {hasAiRiskData ? (
            <div style={styles.chartWrapper}>
              <Bar data={aiRiskBarData} options={chartOptions} />
            </div>
          ) : (
            <EmptyChartState message="No AI health risk data available yet." />
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "28px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    flexWrap: "wrap",
    gap: "10px",
  },
  title: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  subtext: {
    fontSize: "13px",
    color: "#546E7A",
    margin: "2px 0 0 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
    gap: "20px",
  },
  chartCard: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "22px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
  },
  chartTitle: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 18px 0",
  },
  chartWrapper: {
    height: "250px",
    position: "relative",
  },
  pieWrapper: {
    height: "250px",
    position: "relative",
    maxWidth: "280px",
    margin: "0 auto",
  },
};

export default ChartCard;
