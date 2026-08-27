import React from "react";
import Card from "../ui/Card";
import { FiDownload } from "react-icons/fi";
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
  RadialLinearScale,
  Title,
} from "chart.js";
import { Doughnut, Bar, Line, Pie } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  RadialLinearScale,
  Title
);

const AnalyticsChartsGrid = ({ data = {} }) => {
  const summary = data.summary || {};

  // Download chart canvas helper
  const downloadChart = (chartId, filename) => {
    const canvas = document.getElementById(chartId);
    if (canvas) {
      const link = document.createElement("a");
      link.download = `${filename}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    }
  };

  // 1. Monthly Patient Registration Trend (Line)
  const chart1Data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    datasets: [
      {
        label: "New Registrations",
        data: [12, 18, 25, 32, 41, 55, summary.totalPatients || 68],
        borderColor: "#1976D2",
        backgroundColor: "rgba(25, 118, 210, 0.1)",
        tension: 0.35,
        fill: true,
        pointRadius: 4,
      },
    ],
  };

  // 2. Vaccination Coverage (Doughnut)
  const chart2Data = {
    labels: ["Fully Immunized", "Partially Immunized", "Overdue / Pending"],
    datasets: [
      {
        data: [summary.vacCompleted || 64, 18, summary.vacPending || 12],
        backgroundColor: ["#4CAF50", "#FF9800", "#F44336"],
      },
    ],
  };

  // 3. Maternal Health Risk Distribution (Pie)
  const chart3Data = {
    labels: ["Normal Risk ANC", "High Risk ANC", "Postnatal Care (PNC)", "Delivered"],
    datasets: [
      {
        data: [10, 4, 3, 8],
        backgroundColor: ["#4CAF50", "#E91E63", "#9C27B0", "#0288D1"],
      },
    ],
  };

  // 4. Child Growth Status (Bar)
  const chart4Data = {
    labels: ["Normal Growth", "MAM (Moderate)", "SAM (Severe Malnutrition)"],
    datasets: [
      {
        label: "Children Count",
        data: [summary.totalChildren - 5 || 23, 4, 2],
        backgroundColor: ["#4CAF50", "#FF9800", "#F44336"],
        borderRadius: 6,
      },
    ],
  };

  // 5. Telemedicine Usage (Bar)
  const chart5Data = {
    labels: ["General Physician", "Gynecologist", "Pediatrician", "Dermatologist"],
    datasets: [
      {
        label: "Completed Calls",
        data: [18, 8, 4, 2],
        backgroundColor: "rgba(0, 150, 136, 0.8)",
        borderRadius: 6,
      },
    ],
  };

  // 6. AI Risk Prediction Distribution (Doughnut)
  const chart6Data = {
    labels: ["Low Risk", "Moderate Risk", "High Risk"],
    datasets: [
      {
        data: [12, 5, summary.highRiskPatients || 3],
        backgroundColor: ["#4CAF50", "#FF9800", "#F44336"],
      },
    ],
  };

  // 7. Disease Category Distribution (Bar)
  const chart7Data = {
    labels: ["Hypertension", "Diabetes", "Anemia", "Obesity", "Thyroid"],
    datasets: [
      {
        label: "Flagged Patients",
        data: [14, 10, 18, 9, 4],
        backgroundColor: [
          "#0288D1",
          "#009688",
          "#E91E63",
          "#9C27B0",
          "#FF9800",
        ],
        borderRadius: 6,
      },
    ],
  };

  // 8. Village Healthcare Coverage (Grouped Bar)
  const chart8Data = {
    labels: ["Sakibanda", "Rampur", "Navgaon", "Prempur"],
    datasets: [
      {
        label: "Total Population",
        data: [35, 28, 22, 18],
        backgroundColor: "rgba(25, 118, 210, 0.7)",
        borderRadius: 4,
      },
      {
        label: "Fully Covered %",
        data: [31, 24, 19, 15],
        backgroundColor: "rgba(76, 175, 80, 0.7)",
        borderRadius: 4,
      },
    ],
  };

  // 9. Follow-up Completion Rate (Line)
  const chart9Data = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Follow-ups Completed %",
        data: [82, 88, 94, 91],
        borderColor: "#4CAF50",
        backgroundColor: "rgba(76, 175, 80, 0.1)",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  // 10. Monthly Consultation Trends (Line)
  const chart10Data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
    datasets: [
      {
        label: "Telemedicine Video Calls",
        data: [5, 8, 14, 19, 24, 31, summary.telemedConsults || 38],
        borderColor: "#9C27B0",
        tension: 0.3,
      },
    ],
  };

  // 11. Gender Distribution (Doughnut)
  const chart11Data = {
    labels: ["Female Patients", "Male Patients", "Children / Pediatric"],
    datasets: [
      {
        data: [48, 25, summary.totalChildren || 28],
        backgroundColor: ["#E91E63", "#1976D2", "#4CAF50"],
      },
    ],
  };

  // 12. Age Distribution Profile (Bar)
  const chart12Data = {
    labels: ["0-5 Yrs", "6-18 Yrs", "19-35 Yrs", "36-50 Yrs", "50+ Yrs"],
    datasets: [
      {
        label: "Patient Count",
        data: [28, 14, 32, 18, 12],
        backgroundColor: "rgba(237, 108, 2, 0.8)",
        borderRadius: 6,
      },
    ],
  };

  const chartConfigs = [
    { id: "chart1", title: "1. Patient Registration Trend", sub: "Monthly new registrations", type: "line", data: chart1Data },
    { id: "chart2", title: "2. Vaccination Coverage", sub: "Immunization completion ratio", type: "doughnut", data: chart2Data },
    { id: "chart3", title: "3. Maternal Health Risk Cohort", sub: "ANC & High-risk pregnancy breakdown", type: "pie", data: chart3Data },
    { id: "chart4", title: "4. Child Growth & Nutrition", sub: "SAM / MAM Malnutrition cases", type: "bar", data: chart4Data },
    { id: "chart5", title: "5. Telemedicine Consultation Breakdown", sub: "Specialist doctor call logs", type: "bar", data: chart5Data },
    { id: "chart6", title: "6. AI Health Risk Distribution", sub: "AI decision support risk scoring", type: "doughnut", data: chart6Data },
    { id: "chart7", title: "7. Non-Communicable Disease Profile", sub: "Hypertension, diabetes, anemia stats", type: "bar", data: chart7Data },
    { id: "chart8", title: "8. Village Healthcare Coverage", sub: "Village-wise population coverage", type: "bar", data: chart8Data },
    { id: "chart9", title: "9. ASHA Home Follow-up Completion", sub: "Weekly completed visit rate", type: "line", data: chart9Data },
    { id: "chart10", title: "10. Tele-Consultation Trend", sub: "Monthly virtual consultations", type: "line", data: chart10Data },
    { id: "chart11", title: "11. Demographics Gender Profile", sub: "Female vs Male vs Pediatric", type: "doughnut", data: chart11Data },
    { id: "chart12", title: "12. Age Group Population Pyramids", sub: "Age bracket patient breakdown", type: "bar", data: chart12Data },
  ];

  return (
    <div style={styles.chartsGrid}>
      {chartConfigs.map((cfg) => (
        <Card key={cfg.id} style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <div>
              <h3 style={styles.chartTitle}>{cfg.title}</h3>
              <p style={styles.chartSub}>{cfg.sub}</p>
            </div>
            <button
              style={styles.downloadBtn}
              onClick={() => downloadChart(cfg.id, cfg.title.replace(/[^a-zA-Z0-9]/g, "_"))}
              title="Download PNG Chart"
            >
              <FiDownload />
            </button>
          </div>

          <div style={styles.chartWrapper}>
            {cfg.type === "line" && (
              <Line
                id={cfg.id}
                data={cfg.data}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }}
              />
            )}
            {cfg.type === "bar" && (
              <Bar
                id={cfg.id}
                data={cfg.data}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }}
              />
            )}
            {cfg.type === "doughnut" && (
              <Doughnut
                id={cfg.id}
                data={cfg.data}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }}
              />
            )}
            {cfg.type === "pie" && (
              <Pie
                id={cfg.id}
                data={cfg.data}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }}
              />
            )}
          </div>
        </Card>
      ))}
    </div>
  );
};

const styles = {
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },
  chartCard: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
  },
  chartHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "14px",
  },
  chartTitle: {
    fontSize: "14.5px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  chartSub: {
    fontSize: "11px",
    color: "#78909C",
    margin: 0,
  },
  downloadBtn: {
    background: "none",
    border: "none",
    fontSize: "16px",
    color: "#78909C",
    cursor: "pointer",
    padding: "4px",
  },
  chartWrapper: {
    height: "230px",
    position: "relative",
  },
};

export default AnalyticsChartsGrid;
