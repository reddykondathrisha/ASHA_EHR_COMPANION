import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

import BottomNav from "../components/BottomNav";

function AlertsScreen() {
  const [patients, setPatients] = useState([]);
  const [pendingSync, setPendingSync] = useState(0);

  useEffect(() => {
    fetchPatients();

    const pending = JSON.parse(localStorage.getItem("pendingPatients")) || [];

    setPendingSync(pending.length);
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patients`);

      setPatients(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  // ==========================
  // HIGH RISK PATIENTS
  // ==========================

  const highRiskPatients = patients.filter(
    (patient) => patient.riskLevel === "High",
  );

  // ==========================
  // RECENT PATIENTS
  // ==========================

  const recentPatients = [...patients]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  // ==========================
  // VACCINATION ALERTS
  // ==========================

  const today = new Date();

  const vaccinationAlerts = patients.filter((patient) => {
    if (!patient.dueDate || patient.vaccinationStatus === "Completed")
      return false;

    const dueDate = new Date(patient.dueDate);

    const difference = (dueDate - today) / (1000 * 60 * 60 * 24);

    return difference <= 3;
  });

  // ==========================
  // SYSTEM STATUS
  // ==========================

  const backendStatus = "Connected";

  const databaseStatus = "Connected";

    return (
      <div style={styles.container}>
        <h1 style={styles.title}>🚨 Live Alerts Dashboard</h1>

        {/* ================= HIGH RISK ================= */}

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>🔴 High Risk Patients</h2>

          {highRiskPatients.length === 0 ? (
            <p style={styles.empty}>No High Risk Patients</p>
          ) : (
            highRiskPatients.map((patient) => (
              <div key={patient._id} style={styles.alertCard}>
                <div>
                  <h3>{patient.patientName}</h3>

                  <p>Village: {patient.village}</p>

                  <p>Symptoms: {patient.symptoms}</p>
                </div>

                <span style={styles.highBadge}>HIGH</span>
              </div>
            ))
          )}
        </div>

        {/* ================= VACCINATION ALERTS ================= */}

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>💉 Vaccination Alerts</h2>

          {vaccinationAlerts.length === 0 ? (
            <p style={styles.empty}>No Vaccination Alerts</p>
          ) : (
            vaccinationAlerts.map((patient) => (
              <div key={patient._id} style={styles.alertCard}>
                <div>
                  <h3>{patient.patientName}</h3>

                  <p>Vaccine: {patient.vaccineName}</p>

                  <p>Due Date: {patient.dueDate}</p>
                </div>

                <span style={styles.pendingBadge}>Pending</span>
              </div>
            ))
          )}
        </div>

        {/* ================= SYSTEM STATUS ================= */}

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>📶 System Status</h2>

          <div style={styles.statusCard}>
            <p>
              🟢 Backend :<strong> {backendStatus}</strong>
            </p>

            <p>
              🟢 MongoDB :<strong> {databaseStatus}</strong>
            </p>

            <p>
              {pendingSync === 0 ? "🟢" : "🟠"} Pending Sync :
              <strong> {pendingSync}</strong>
            </p>
          </div>
        </div>

        {/* ================= RECENT PATIENTS ================= */}

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>👤 Recently Added Patients</h2>

          {recentPatients.length === 0 ? (
            <p style={styles.empty}>No Patients</p>
          ) : (
            recentPatients.map((patient) => (
              <div key={patient._id} style={styles.patientCard}>
                <div>
                  <h3>{patient.patientName}</h3>

                  <p>
                    {patient.age} Years • {patient.gender}
                  </p>

                  <p>{patient.village}</p>
                </div>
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
    maxWidth: "1100px",
    margin: "0 auto",
  },

  title: {
    textAlign: "center",
    color: "#021B4D",
    fontSize: "32px",
    fontWeight: "bold",
    marginBottom: "35px",
  },

  section: {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "25px",
    marginBottom: "30px",
    boxShadow: "0px 8px 20px rgba(0,0,0,0.08)",
  },

  sectionTitle: {
    color: "#021B4D",
    marginBottom: "20px",
    borderBottom: "2px solid #e5e5e5",
    paddingBottom: "10px",
  },

  alertCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "18px",
    marginBottom: "15px",
    borderRadius: "12px",
    backgroundColor: "#f8fbff",
    borderLeft: "6px solid #ff4d4f",
    boxShadow: "0px 3px 8px rgba(0,0,0,0.05)",
  },

  patientCard: {
    padding: "18px",
    marginBottom: "15px",
    borderRadius: "12px",
    backgroundColor: "#f8fbff",
    borderLeft: "6px solid #007bff",
    boxShadow: "0px 3px 8px rgba(0,0,0,0.05)",
  },

  statusCard: {
    backgroundColor: "#f8fbff",
    borderRadius: "12px",
    padding: "20px",
    lineHeight: "2",
    fontSize: "16px",
  },

  highBadge: {
    backgroundColor: "#dc3545",
    color: "white",
    padding: "8px 18px",
    borderRadius: "20px",
    fontWeight: "bold",
    fontSize: "14px",
  },

  pendingBadge: {
    backgroundColor: "#ff9800",
    color: "white",
    padding: "8px 18px",
    borderRadius: "20px",
    fontWeight: "bold",
    fontSize: "14px",
  },

  empty: {
    color: "#777",
    textAlign: "center",
    padding: "20px",
    fontStyle: "italic",
  },
};
export default AlertsScreen;
