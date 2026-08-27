import React from "react";

import BottomNav from "../components/BottomNav";

function HealthCampScreen() {
  const camps = [
    {
      village: "Sakibanda",
      date: "18 May 2026",
      doctor: "Dr. Ramesh",
      status: "Upcoming",
    },

    {
      village: "Kothapalli",
      date: "22 May 2026",
      doctor: "Dr. Priya",
      status: "Scheduled",
    },

    {
      village: "Ramapuram",
      date: "25 May 2026",
      doctor: "Dr. Suresh",
      status: "Completed",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Health Camp Management 🏥</h1>

      {camps.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.village}</h3>

          <p>Date: {item.date}</p>

          <p>Doctor: {item.doctor}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Completed" ? "#28a745" : "#007bff",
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

export default HealthCampScreen;
