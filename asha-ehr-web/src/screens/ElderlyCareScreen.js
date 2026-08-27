import React from "react";

import BottomNav from "../components/BottomNav";

function ElderlyCareScreen() {
  const elderlyPatients = [
    {
      name: "Ramaiah",
      age: 72,
      bp: "150/95",
      diabetes: "Positive",
      status: "High Risk",
    },

    {
      name: "Lakshmamma",
      age: 68,
      bp: "130/85",
      diabetes: "Negative",
      status: "Stable",
    },

    {
      name: "Krishna Rao",
      age: 75,
      bp: "145/90",
      diabetes: "Positive",
      status: "Monitoring",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Elderly Care Monitoring 👴</h1>

      {elderlyPatients.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.name}</h3>

          <p>Age: {item.age}</p>

          <p>Blood Pressure: {item.bp}</p>

          <p>Diabetes: {item.diabetes}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Stable"
                  ? "#28a745"
                  : item.status === "High Risk"
                    ? "#ff4d4f"
                    : "#ff9800",
            }}
          >
            {item.status}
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

  status: {
    marginTop: "15px",
    color: "white",
    padding: "8px 14px",
    borderRadius: "10px",
    display: "inline-block",
    fontWeight: "bold",
  },
};

export default ElderlyCareScreen;
