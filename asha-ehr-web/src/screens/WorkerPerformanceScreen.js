import React from "react";

import BottomNav from "../components/BottomNav";

function WorkerPerformanceScreen() {
  const performance = [
    {
      title: "Patient Visits",
      value: 45,
      status: "Excellent",
    },

    {
      title: "Vaccinations Completed",
      value: 28,
      status: "Good",
    },

    {
      title: "Emergency Responses",
      value: 6,
      status: "Active",
    },

    {
      title: "Health Camps Conducted",
      value: 4,
      status: "Completed",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>ASHA Worker Performance 📈</h1>

      {performance.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.title}</h3>

          <h2>{item.value}</h2>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Excellent"
                  ? "#28a745"
                  : item.status === "Good"
                    ? "#007bff"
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
    textAlign: "center",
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

export default WorkerPerformanceScreen;
