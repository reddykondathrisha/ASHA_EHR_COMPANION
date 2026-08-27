import React from "react";

import BottomNav from "../components/BottomNav";

function LabTestScreen() {
  const tests = [
    {
      patient: "Sita",
      test: "Blood Test",
      result: "Normal",
      status: "Completed",
    },

    {
      patient: "Rahul",
      test: "Malaria Test",
      result: "Positive",
      status: "Critical",
    },

    {
      patient: "Lakshmi",
      test: "Sugar Test",
      result: "Pending",
      status: "Under Review",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Laboratory Test Management 🧪</h1>

      {tests.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.patient}</h3>

          <p>Test: {item.test}</p>

          <p>Result: {item.result}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Completed"
                  ? "#28a745"
                  : item.status === "Critical"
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

export default LabTestScreen;
