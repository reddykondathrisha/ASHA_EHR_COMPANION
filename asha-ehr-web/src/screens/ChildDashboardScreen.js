import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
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
import { FiArrowLeft, FiAlertTriangle, FiClock } from "react-icons/fi";
import BottomNav from "../components/BottomNav";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

function ChildDashboardScreen() {
  const navigate = useNavigate();
  const workerId = localStorage.getItem("workerId") || "ASH-1001";
  const [children, setChildren] = useState([]);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/children/${workerId}`);
      const data = Array.isArray(response.data) ? response.data : [];
      setChildren(data);
    } catch (error) {
      console.log(error);
    }
  };

  const totalChildren = children.length;
  const normalNutrition = children.filter((c) => c.nutritionStatus === "Normal").length;
  const moderateNutrition = children.filter((c) => c.nutritionStatus === "Moderate" || c.nutritionStatus === "Underweight").length;
  const severeNutrition = children.filter((c) => c.nutritionStatus === "Severe" || c.nutritionStatus === "Severely Underweight").length;

  const vaccinatedChildren = children.filter((c) => c.vaccinationStatus === "Completed").length;
  const pendingVaccination = children.filter((c) => c.vaccinationStatus === "Pending" || c.vaccinationStatus === "Overdue").length;

  const nutritionData = {
    labels: ["Normal", "Moderate", "Severe"],
    datasets: [
      {
        data: [normalNutrition, moderateNutrition, severeNutrition],
        backgroundColor: ["#2E7D32", "#ED6C02", "#D32F2F"],
      },
    ],
  };

  const vaccinationData = {
    labels: ["Completed", "Pending"],
    datasets: [
      {
        label: "Children Count",
        data: [vaccinatedChildren, pendingVaccination],
        backgroundColor: ["#2E7D32", "#ED6C02"],
      },
    ],
  };

  const ageGroups = { "0-12m": 0, "13-24m": 0, "25-36m": 0, "36m+": 0 };
  children.forEach((child) => {
    const age = Number(child.ageMonths || 0);
    if (age <= 12) ageGroups["0-12m"]++;
    else if (age <= 24) ageGroups["13-24m"]++;
    else if (age <= 36) ageGroups["25-36m"]++;
    else ageGroups["36m+"]++;
  });

  const ageData = {
    labels: Object.keys(ageGroups),
    datasets: [
      {
        label: "Children",
        data: Object.values(ageGroups),
        backgroundColor: "#1976D2",
      },
    ],
  };

  const villageCounts = {};
  children.forEach((child) => {
    if (child.village) {
      villageCounts[child.village] = (villageCounts[child.village] || 0) + 1;
    }
  });

  const villageData = {
    labels: Object.keys(villageCounts).length > 0 ? Object.keys(villageCounts) : ["Default Village"],
    datasets: [
      {
        label: "Children",
        data: Object.values(villageCounts).length > 0 ? Object.values(villageCounts) : [totalChildren],
        backgroundColor: "#0D47A1",
      },
    ],
  };

  const severeChildren = children.filter(
    (c) => c.nutritionStatus === "Severe" || c.nutritionStatus === "Severely Underweight"
  );
  const vaccineDue = children.filter((c) => c.vaccinationStatus === "Pending");

  return (
    <div style={styles.container}>
      <div style={styles.mainWrapper}>
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate("/children")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Child Health Management
          </button>
          <h1 style={styles.title}>👶 Pediatric Health Analytics Dashboard</h1>
        </div>

        {/* Summary Grid */}
        <div style={styles.summaryGrid}>
          <div style={styles.card}>
            <h2 style={styles.cardVal}>{totalChildren}</h2>
            <p style={styles.cardLbl}>Total Registered Children</p>
          </div>
          <div style={{ ...styles.card, borderLeft: "5px solid #2E7D32" }}>
            <h2 style={{ ...styles.cardVal, color: "#2E7D32" }}>{normalNutrition}</h2>
            <p style={styles.cardLbl}>🟢 Normal Nutrition</p>
          </div>
          <div style={{ ...styles.card, borderLeft: "5px solid #ED6C02" }}>
            <h2 style={{ ...styles.cardVal, color: "#ED6C02" }}>{moderateNutrition}</h2>
            <p style={styles.cardLbl}>🟠 Moderate Underweight</p>
          </div>
          <div style={{ ...styles.card, borderLeft: "5px solid #D32F2F" }}>
            <h2 style={{ ...styles.cardVal, color: "#D32F2F" }}>{severeNutrition}</h2>
            <p style={styles.cardLbl}>🔴 Severe Malnutrition</p>
          </div>
          <div style={{ ...styles.card, borderLeft: "5px solid #1976D2" }}>
            <h2 style={{ ...styles.cardVal, color: "#1976D2" }}>{vaccinatedChildren}</h2>
            <p style={styles.cardLbl}>💉 Fully Vaccinated</p>
          </div>
          <div style={{ ...styles.card, borderLeft: "5px solid #0D47A1" }}>
            <h2 style={{ ...styles.cardVal, color: "#0D47A1" }}>{pendingVaccination}</h2>
            <p style={styles.cardLbl}>⏳ Pending Vaccination</p>
          </div>
        </div>

        {/* Chart Grid */}
        <div style={styles.chartGrid}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Nutrition Breakdown</h3>
            <div style={styles.pieWrapper}>
              <Pie data={nutritionData} />
            </div>
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Vaccination Progress</h3>
            <Bar data={vaccinationData} />
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Age Demographics</h3>
            <Bar data={ageData} />
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Village Distribution</h3>
            <Bar data={villageData} />
          </div>
        </div>

        {/* Live Alerts Section */}
        <div style={styles.alertGrid}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>
              <FiAlertTriangle style={{ color: "#D32F2F", marginRight: 8 }} /> Severe Malnutrition Alerts
            </h3>
            {severeChildren.length === 0 ? (
              <p style={{ color: "#2E7D32", fontWeight: "600" }}>No Severe Malnutrition Cases 🎉</p>
            ) : (
              severeChildren.map((c) => (
                <div key={c._id} style={styles.alertItem}>
                  <div>
                    <strong>{c.childName}</strong>
                    <div style={{ fontSize: "12px", color: "#546E7A" }}>{c.village} • Age: {c.ageMonths}m</div>
                  </div>
                  <span style={{ color: "#D32F2F", fontWeight: "bold", fontSize: "13px" }}>SAM Severe</span>
                </div>
              ))
            )}
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>
              <FiClock style={{ color: "#ED6C02", marginRight: 8 }} /> Upcoming Immunizations Due
            </h3>
            {vaccineDue.length === 0 ? (
              <p style={{ color: "#2E7D32", fontWeight: "600" }}>No Pending Vaccinations 🎉</p>
            ) : (
              vaccineDue.map((c) => (
                <div key={c._id} style={styles.alertItem}>
                  <div>
                    <strong>{c.childName}</strong>
                    <div style={{ fontSize: "12px", color: "#546E7A" }}>
                      {c.nextVaccine || "BCG / Schedule"}
                    </div>
                  </div>
                  <span style={{ color: "#ED6C02", fontWeight: "bold", fontSize: "13px" }}>
                    📅 {c.nextVaccineDate || "Scheduled"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F4F8FC",
    paddingBottom: "90px",
  },
  mainWrapper: {
    maxWidth: "1280px",
    margin: "0 auto",
    padding: "24px 20px",
  },
  header: {
    marginBottom: "20px",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#1976D2",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    marginBottom: "10px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    color: "#0D47A1",
    fontSize: "26px",
    fontWeight: "700",
    margin: 0,
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    textAlign: "center",
  },
  cardVal: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 4px 0",
  },
  cardLbl: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#546E7A",
    margin: 0,
  },
  chartGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(500px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  chartCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
  },
  chartTitle: {
    color: "#0D47A1",
    margin: "0 0 16px 0",
    fontSize: "16px",
    fontWeight: "700",
  },
  pieWrapper: {
    width: "280px",
    margin: "0 auto",
  },
  alertGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },
  alertItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 14px",
    borderRadius: "8px",
    backgroundColor: "#FAFAFA",
    marginBottom: "8px",
    border: "1px solid #ECEFF1",
  },
};

export default ChildDashboardScreen;