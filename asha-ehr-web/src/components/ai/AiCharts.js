import React from "react";
import Card from "../ui/Card";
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
} from "chart.js";
import { Doughnut, Bar, Line } from "react-chartjs-2";
import {
  normalizeRiskLevel,
  isHypertensionRiskRecord,
  isDiabetesRiskRecord,
  isAnemiaRiskRecord,
  isObesityRiskRecord,
  isPregnancyRiskRecord,
  isChildMalnutritionRiskRecord,
} from "../../utils/aiRiskHelpers";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title
);

const AiCharts = ({ predictions = [], villagesList = [] }) => {
  if (predictions.length === 0) {
    return (
      <div style={styles.emptyChartsGrid}>
        <Card style={styles.emptyCard}>
          <h3 style={styles.chartTitle}>AI Clinical Analytics & Trends</h3>
          <p style={styles.emptyText}>No data available.</p>
        </Card>
      </div>
    );
  }

  // 1. Overall Risk Level Breakdown
  const levelCounts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  predictions.forEach((item) => {
    const lvl = normalizeRiskLevel(item);
    if (levelCounts[lvl] !== undefined) levelCounts[lvl]++;
    else levelCounts.LOW++;
  });

  const doughnutData = {
    labels: ["Low Risk (Stable)", "Moderate Risk (PHC Visit)", "High Risk (Urgent Referral)"],
    datasets: [
      {
        data: [levelCounts.LOW, levelCounts.MEDIUM, levelCounts.HIGH],
        backgroundColor: ["#4CAF50", "#FF9800", "#F44336"],
        borderWidth: 2,
        borderColor: "#FFFFFF",
      },
    ],
  };

  // 2. Specific Disease Risk Category Bar Chart
  const diseaseRiskCounts = {
    Hypertension: 0,
    Diabetes: 0,
    Anemia: 0,
    Obesity: 0,
    Maternal: 0,
    Malnutrition: 0,
  };

  predictions.forEach((item) => {
    if (isHypertensionRiskRecord(item)) diseaseRiskCounts.Hypertension++;
    if (isDiabetesRiskRecord(item)) diseaseRiskCounts.Diabetes++;
    if (isAnemiaRiskRecord(item)) diseaseRiskCounts.Anemia++;
    if (isObesityRiskRecord(item)) diseaseRiskCounts.Obesity++;
    if (isPregnancyRiskRecord(item)) diseaseRiskCounts.Maternal++;
    if (isChildMalnutritionRiskRecord(item)) diseaseRiskCounts.Malnutrition++;
  });

  const diseaseBarData = {
    labels: Object.keys(diseaseRiskCounts),
    datasets: [
      {
        label: "Patients Flagged at Risk",
        data: Object.values(diseaseRiskCounts),
        backgroundColor: [
          "rgba(2, 136, 209, 0.8)",
          "rgba(0, 150, 136, 0.8)",
          "rgba(233, 30, 99, 0.8)",
          "rgba(156, 39, 176, 0.8)",
          "rgba(244, 67, 54, 0.8)",
          "rgba(237, 108, 2, 0.8)",
        ],
        borderRadius: 6,
      },
    ],
  };

  // 3. Village-wise High & Moderate Risk Distribution
  const villageHighRisk = {};
  villagesList.forEach((v) => {
    if (v) villageHighRisk[v] = 0;
  });

  predictions.forEach((item) => {
    const v = item.village ? item.village.trim() : null;
    const lvl = normalizeRiskLevel(item);
    if (v) {
      if (villageHighRisk[v] === undefined) villageHighRisk[v] = 0;
      if (lvl === "HIGH" || lvl === "MEDIUM") {
        villageHighRisk[v]++;
      }
    }
  });

  const villageKeys = Object.keys(villageHighRisk);
  const villageBarData = {
    labels: villageKeys.length > 0 ? villageKeys : ["No Village Data"],
    datasets: [
      {
        label: "High/Moderate Risk Cases",
        data: villageKeys.length > 0 ? Object.values(villageHighRisk) : [0],
        backgroundColor: "rgba(244, 67, 54, 0.75)",
        borderRadius: 6,
      },
    ],
  };

  // 4. Monthly High Risk Trend Line Chart (Live Dynamic Window)
  const monthsList = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyCounts = Array(12).fill(0);

  predictions.forEach((item) => {
    const dateStr = item.analyzedAt || item.createdAt || item.updatedAt || item.assessment_date;
    if (dateStr) {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        monthlyCounts[d.getMonth()]++;
      }
    }
  });

  const currentMonthIdx = new Date().getMonth();
  const startMonthIdx = Math.max(0, currentMonthIdx - 5);
  const trendLabels = monthsList.slice(startMonthIdx, currentMonthIdx + 1);
  const trendDataValues = monthlyCounts.slice(startMonthIdx, currentMonthIdx + 1);

  const monthlyTrendData = {
    labels: trendLabels,
    datasets: [
      {
        label: "Risk Identification Assessments",
        data: trendDataValues,
        borderColor: "#F44336",
        backgroundColor: "rgba(244, 67, 54, 0.1)",
        tension: 0.35,
        fill: true,
        pointRadius: 4,
      },
    ],
  };

  return (
    <div style={styles.chartsGrid}>
      {/* Chart 1: Risk Level Doughnut */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Overall Patient Risk Distribution</h3>
        <p style={styles.chartSub}>Low vs Moderate vs High Risk Patient Stratification</p>
        <div style={styles.chartWrapper}>
          <Doughnut
            data={doughnutData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: "bottom" } },
            }}
          />
        </div>
      </Card>

      {/* Chart 2: Disease Specific Risk */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Disease Risk Factor Breakdown</h3>
        <p style={styles.chartSub}>Patients Flagged Across Key Non-Communicable Diseases</p>
        <div style={styles.chartWrapper}>
          <Bar
            data={diseaseBarData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </Card>

      {/* Chart 3: Village Risk Distribution */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Village High-Risk Cohort Comparison</h3>
        <p style={styles.chartSub}>Geographic Cluster of High & Moderate Risk Patients</p>
        <div style={styles.chartWrapper}>
          <Bar
            data={villageBarData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </Card>

      {/* Chart 4: Monthly Trend */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Monthly AI Identification Trend</h3>
        <p style={styles.chartSub}>Cumulative High-Risk Early Detections</p>
        <div style={styles.chartWrapper}>
          <Line
            data={monthlyTrendData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </Card>
    </div>
  );
};

const styles = {
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  emptyChartsGrid: {
    marginBottom: "24px",
  },
  emptyCard: {
    padding: "30px",
    textAlign: "center",
  },
  emptyText: {
    fontSize: "14px",
    color: "#78909C",
    fontWeight: "600",
    margin: "10px 0 0 0",
  },
  chartCard: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
  },
  chartTitle: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  chartSub: {
    fontSize: "11px",
    color: "#78909C",
    margin: "0 0 16px 0",
  },
  chartWrapper: {
    height: "220px",
    position: "relative",
  },
};

export default AiCharts;
