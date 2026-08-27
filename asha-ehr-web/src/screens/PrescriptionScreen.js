import React from "react";

import BottomNav from "../components/BottomNav";

function PrescriptionScreen() {
  const prescriptions = [
    {
      patient: "Sita",
      doctor: "Dr. Ramesh",
      medicine: "Iron Tablets",
      dosage: "1 tablet after food",
      status: "Active",
    },

    {
      patient: "Rahul",
      doctor: "Dr. Priya",
      medicine: "Paracetamol",
      dosage: "2 times daily",
      status: "Completed",
    },

    {
      patient: "Lakshmi",
      doctor: "Dr. Suresh",
      medicine: "Calcium Tablets",
      dosage: "1 tablet morning",
      status: "Pending",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Digital Prescriptions 📄</h1>

      {prescriptions.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.patient}</h3>

          <p>Doctor: {item.doctor}</p>

          <p>Medicine: {item.medicine}</p>

          <p>Dosage: {item.dosage}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Completed"
                  ? "#28a745"
                  : item.status === "Active"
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

export default PrescriptionScreen;
