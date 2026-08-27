import React from "react";

import BottomNav from "../components/BottomNav";

function EmergencyScreen() {
  const emergencies = [
    {
      patient: "Sita",
      village: "Sakibanda",
      issue: "High Fever",
      priority: "Critical",
    },

    {
      patient: "Ramu",
      village: "Kothapalli",
      issue: "Accident Injury",
      priority: "Emergency",
    },

    {
      patient: "Lakshmi",
      village: "Ramapuram",
      issue: "Pregnancy Complication",
      priority: "Critical",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Emergency Alerts 🚨</h1>

      {emergencies.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.patient}</h3>

          <p>Village: {item.village}</p>

          <p>Issue: {item.issue}</p>

          <div
            style={{
              ...styles.priority,

              backgroundColor:
                item.priority === "Critical" ? "#ff4d4f" : "#ff9800",
            }}
          >
            {item.priority}
          </div>
        </div>
      ))}

      <BottomNav />
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#eef2f7",
    padding: "20px",
    paddingBottom: "100px",
  },

  title: {
    textAlign: "center",
    color: "#021B4D",
    marginBottom: "25px",
  },

  card: {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "15px",
    marginBottom: "18px",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
  },

  priority: {
    marginTop: "15px",
    color: "white",
    padding: "8px 14px",
    borderRadius: "10px",
    display: "inline-block",
    fontWeight: "bold",
  },
};

export default EmergencyScreen;
