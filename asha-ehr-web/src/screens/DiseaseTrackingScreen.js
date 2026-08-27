import React from "react";

import BottomNav from "../components/BottomNav";

function DiseaseTrackingScreen() {
  const diseases = [
    {
      disease: "Dengue",
      village: "Sakibanda",
      activeCases: 5,
      status: "High Risk",
    },

    {
      disease: "Malaria",
      village: "Kothapalli",
      activeCases: 2,
      status: "Under Control",
    },

    {
      disease: "Typhoid",
      village: "Ramapuram",
      activeCases: 4,
      status: "Monitoring",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Disease Tracking 🦠</h1>

      {diseases.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.disease}</h3>

          <p>Village: {item.village}</p>

          <p>Active Cases: {item.activeCases}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "High Risk"
                  ? "#ff4d4f"
                  : item.status === "Under Control"
                    ? "#28a745"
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

export default DiseaseTrackingScreen;
