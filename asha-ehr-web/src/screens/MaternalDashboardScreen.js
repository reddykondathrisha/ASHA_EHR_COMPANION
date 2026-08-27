import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from "chart.js";

import { Pie, Bar } from "react-chartjs-2";

import BottomNav from "../components/BottomNav";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function MaternalDashboardScreen() {
  const [mothers, setMothers] = useState([]);

  useEffect(() => {
    fetchMothers();
  }, []);

  const fetchMothers = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/maternal`);

      setMothers(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  // ==========================
  // DASHBOARD COUNTS
  // ==========================

  const totalMothers = mothers.length;

  const highRisk = mothers.filter((m) => m.highRisk).length;

  const normalPregnancy = totalMothers - highRisk;

  const ancCompleted = mothers.filter((m) => Number(m.ancVisits) >= 4).length;

  const ancPending = totalMothers - ancCompleted;

  // ==========================
  // PREGNANCY MONTH
  // ==========================

  const monthCounts = {};

  mothers.forEach((mother) => {
    const month = mother.pregnancyMonth;

    monthCounts[month] = (monthCounts[month] || 0) + 1;
  });

  const pregnancyMonthData = {
    labels: Object.keys(monthCounts),

    datasets: [
      {
        label: "Pregnant Women",

        data: Object.values(monthCounts),

        backgroundColor: "#e91e63",
      },
    ],
  };

  // ==========================
  // HIGH RISK PIE
  // ==========================

  const riskData = {
    labels: ["High Risk", "Normal"],

    datasets: [
      {
        data: [highRisk, normalPregnancy],

        backgroundColor: ["#f44336", "#4CAF50"],
      },
    ],
  };
  // ==========================
  // RECENT PREGNANT WOMEN
  // ==========================

  const recentMothers = [...mothers]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  // ==========================
  // EDD DUE THIS MONTH
  // ==========================

  const currentMonth = new Date().getMonth();

  const eddThisMonth = mothers.filter((mother) => {
    if (!mother.edd) return false;

    return new Date(mother.edd).getMonth() === currentMonth;
  });

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🤰 Maternal Health Dashboard</h1>

      {/* ================= SUMMARY CARDS ================= */}

      <div style={styles.summaryGrid}>
        <div style={styles.card}>
          <h2>{totalMothers}</h2>
          <p>Total Mothers</p>
        </div>

        <div style={styles.highRiskCard}>
          <h2>{highRisk}</h2>
          <p>🔴 High Risk</p>
        </div>

        <div style={styles.card}>
          <h2>{normalPregnancy}</h2>
          <p>🟢 Normal</p>
        </div>

        <div style={styles.card}>
          <h2>{ancCompleted}</h2>
          <p>✅ ANC Completed</p>
        </div>

        <div style={styles.card}>
          <h2>{ancPending}</h2>
          <p>⏳ ANC Pending</p>
        </div>

        <div style={styles.card}>
          <h2>{eddThisMonth.length}</h2>
          <p>📅 EDD This Month</p>
        </div>
      </div>

      {/* ================= CHARTS ================= */}

      <div style={styles.chartGrid}>
        <div style={styles.chartCard}>
          <h2>🤰 Pregnancy Month Distribution</h2>

          <Bar data={pregnancyMonthData} />
        </div>

        <div style={styles.chartCard}>
          <h2>🚨 High Risk Distribution</h2>

          <div style={styles.pieContainer}>
            <Pie data={riskData} />
          </div>
        </div>
      </div>

      {/* ================= RECENT MOTHERS ================= */}

      <div style={styles.chartCard}>
        <h2>👩 Recently Registered Mothers</h2>

        {recentMothers.length === 0 ? (
          <p>No Records Found</p>
        ) : (
          recentMothers.map((mother) => (
            <div key={mother._id} style={styles.listItem}>
              <div>
                <strong>{mother.motherName}</strong>

                <br />

                {mother.village}
              </div>

              <span>Month {mother.pregnancyMonth}</span>
            </div>
          ))
        )}
      </div>

      {/* ================= EDD ALERTS ================= */}

      <div style={styles.chartCard}>
        <h2>📅 Expected Deliveries This Month</h2>

        {eddThisMonth.length === 0 ? (
          <p>No Expected Deliveries</p>
        ) : (
          eddThisMonth.map((mother) => (
            <div key={mother._id} style={styles.listItem}>
              <div>
                <strong>{mother.motherName}</strong>

                <br />

                {mother.village}
              </div>

              <span>{mother.edd}</span>
            </div>
          ))
        )}
      </div>

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#eef3f8",
    padding: "30px",
    paddingBottom: "120px",
    maxWidth: "1300px",
    margin: "0 auto",
  },

  title: {
    textAlign: "center",
    color: "#021B4D",
    fontSize: "34px",
    fontWeight: "bold",
    marginBottom: "35px",
  },

  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
    gap: "20px",
    marginBottom: "35px",
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "22px",
    textAlign: "center",
    boxShadow: "0px 8px 20px rgba(0,0,0,0.08)",
  },

  highRiskCard: {
    backgroundColor: "#ffebee",
    borderLeft: "6px solid #f44336",
    borderRadius: "18px",
    padding: "22px",
    textAlign: "center",
    boxShadow: "0px 8px 20px rgba(0,0,0,0.08)",
  },

  chartGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(500px,1fr))",
    gap: "25px",
    marginBottom: "30px",
  },

  chartCard: {
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    padding: "25px",
    boxShadow: "0px 8px 20px rgba(0,0,0,0.08)",
    marginBottom: "25px",
  },

  pieContainer: {
    width: "300px",
    margin: "20px auto",
  },

  listItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8fbff",
    padding: "15px",
    marginTop: "12px",
    borderRadius: "12px",
    borderLeft: "5px solid #e91e63",
  },
};

export default MaternalDashboardScreen;