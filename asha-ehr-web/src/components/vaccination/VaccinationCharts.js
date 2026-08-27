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
import { getNormalizedVaccinationStatus } from "../../utils/vaccinationUtils";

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

const VaccinationCharts = ({ vaccinations = [], villagesList = [] }) => {
  // 1. Status Breakdown (Completed vs Due Today vs Upcoming vs Overdue)
  const statusCounts = {
    Completed: 0,
    "Due Today": 0,
    Upcoming: 0,
    Overdue: 0,
  };

  vaccinations.forEach((item) => {
    const status = getNormalizedVaccinationStatus(item);
    if (statusCounts[status] !== undefined) {
      statusCounts[status]++;
    } else {
      statusCounts.Upcoming++;
    }
  });

  const doughnutData = {
    labels: ["Completed Doses", "Due Today", "Upcoming Doses", "Overdue / Missed"],
    datasets: [
      {
        data: [
          statusCounts.Completed,
          statusCounts["Due Today"],
          statusCounts.Upcoming,
          statusCounts.Overdue,
        ],
        backgroundColor: ["#4CAF50", "#FF9800", "#1976D2", "#F44336"],
        borderWidth: 2,
        borderColor: "#FFFFFF",
      },
    ],
  };

  // 2. Village Distribution Chart (Strictly Live Data)
  const villageMap = {};

  // Seed with villagesList if available
  villagesList.forEach((v) => {
    if (v) villageMap[v] = 0;
  });

  vaccinations.forEach((item) => {
    if (item.village) {
      villageMap[item.village] = (villageMap[item.village] || 0) + 1;
    }
  });

  const villageLabels = Object.keys(villageMap);
  const villageDataValues = Object.values(villageMap);

  const villageBarData = {
    labels: villageLabels.length > 0 ? villageLabels : ["No Village Data"],
    datasets: [
      {
        label: "Vaccination Records",
        data: villageLabels.length > 0 ? villageDataValues : [0],
        backgroundColor: "rgba(25, 118, 210, 0.75)",
        borderRadius: 6,
      },
    ],
  };

  // 3. Monthly Immunization Trend Line Chart (Strictly Live Data)
  const monthsList = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyCounts = Array(12).fill(0);

  vaccinations.forEach((item) => {
    const dateStr = item.vaccinationDate || item.administeredDate || item.dueDate || item.scheduledDate || item.createdAt;
    if (dateStr) {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        const monthIndex = d.getMonth();
        monthlyCounts[monthIndex]++;
      }
    }
  });

  // Determine active 6-month window or display full year
  const currentMonthIdx = new Date().getMonth();
  const startMonthIdx = Math.max(0, currentMonthIdx - 5);
  const trendLabels = monthsList.slice(startMonthIdx, currentMonthIdx + 1);
  const trendDataValues = monthlyCounts.slice(startMonthIdx, currentMonthIdx + 1);

  const monthlyTrendData = {
    labels: trendLabels,
    datasets: [
      {
        label: "Doses Administered / Scheduled",
        data: trendDataValues,
        borderColor: "#1976D2",
        backgroundColor: "rgba(25, 118, 210, 0.1)",
        tension: 0.35,
        fill: true,
        pointRadius: 4,
      },
    ],
  };

  // 4. Vaccine Type Coverage (Strictly Live Data)
  const vaccineTypeCounts = {
    BCG: 0,
    OPV: 0,
    Pentavalent: 0,
    Rotavirus: 0,
    MR: 0,
    DPT: 0,
    "Hep B": 0,
    IPV: 0,
  };

  vaccinations.forEach((item) => {
    const name = (item.vaccineName || item.vaccine || "").toUpperCase();
    if (name.includes("BCG")) vaccineTypeCounts.BCG++;
    else if (name.includes("OPV")) vaccineTypeCounts.OPV++;
    else if (name.includes("PENTA")) vaccineTypeCounts.Pentavalent++;
    else if (name.includes("ROTA")) vaccineTypeCounts.Rotavirus++;
    else if (name.includes("MR")) vaccineTypeCounts.MR++;
    else if (name.includes("DPT")) vaccineTypeCounts.DPT++;
    else if (name.includes("HEP")) vaccineTypeCounts["Hep B"]++;
    else if (name.includes("IPV")) vaccineTypeCounts.IPV++;
  });

  const vaccineTypeBarData = {
    labels: Object.keys(vaccineTypeCounts),
    datasets: [
      {
        label: "Administered / Scheduled Doses",
        data: Object.values(vaccineTypeCounts),
        backgroundColor: [
          "rgba(76, 175, 80, 0.8)",
          "rgba(33, 150, 243, 0.8)",
          "rgba(156, 39, 176, 0.8)",
          "rgba(255, 152, 0, 0.8)",
          "rgba(233, 30, 99, 0.8)",
          "rgba(0, 150, 136, 0.8)",
          "rgba(121, 85, 72, 0.8)",
          "rgba(63, 81, 181, 0.8)",
        ],
        borderRadius: 6,
      },
    ],
  };

  return (
    <div style={styles.chartsGrid}>
      {/* Chart 1: Status Doughnut */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Vaccination Status Breakdown</h3>
        <p style={styles.chartSub}>Completed vs Due Today vs Upcoming vs Overdue</p>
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

      {/* Chart 2: Monthly Trends */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Monthly Vaccination Trend</h3>
        <p style={styles.chartSub}>Cumulative Doses Administered Across Sessions</p>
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

      {/* Chart 3: Vaccine Type Distribution */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Vaccine Type Distribution</h3>
        <p style={styles.chartSub}>UIP Vaccine Dose Coverage (BCG, OPV, Penta, MR, DPT)</p>
        <div style={styles.chartWrapper}>
          <Bar
            data={vaccineTypeBarData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
            }}
          />
        </div>
      </Card>

      {/* Chart 4: Village Statistics */}
      <Card style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Village-wise Immunization Coverage</h3>
        <p style={styles.chartSub}>Child Cohort Registered Across Sub-Center Villages</p>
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

export default VaccinationCharts;
