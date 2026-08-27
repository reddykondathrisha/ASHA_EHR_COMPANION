import React from "react";

import BottomNav from "../components/BottomNav";

function PregnancyScreen() {
  const pregnancies = [
    {
      name: "Sita",
      month: "7 Months",
      dueDate: "10 July 2026",
      risk: "High Risk",
    },

    {
      name: "Lakshmi",
      month: "5 Months",
      dueDate: "22 August 2026",
      risk: "Normal",
    },

    {
      name: "Radha",
      month: "8 Months",
      dueDate: "02 June 2026",
      risk: "High Risk",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Pregnancy Monitoring 🤰</h1>

      {pregnancies.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.name}</h3>

          <p>Pregnancy Stage: {item.month}</p>

          <p>Due Date: {item.dueDate}</p>

          <div
            style={{
              ...styles.riskBadge,

              backgroundColor:
                item.risk === "High Risk" ? "#ff4d4f" : "#28a745",
            }}
          >
            {item.risk}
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

  riskBadge: {
    marginTop: "15px",
    color: "white",
    padding: "8px 14px",
    borderRadius: "10px",
    display: "inline-block",
    fontWeight: "bold",
  },
};

export default PregnancyScreen;
