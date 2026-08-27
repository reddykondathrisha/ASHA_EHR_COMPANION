import React from "react";

import BottomNav from "../components/BottomNav";

function MedicineReminderScreen() {
  const medicines = [
    {
      patient: "Sita",
      medicine: "Iron Tablets",
      timing: "Morning - 8:00 AM",
      status: "Pending",
    },

    {
      patient: "Rahul",
      medicine: "Paracetamol",
      timing: "Afternoon - 2:00 PM",
      status: "Completed",
    },

    {
      patient: "Lakshmi",
      medicine: "Calcium Tablets",
      timing: "Night - 9:00 PM",
      status: "Pending",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Medicine Reminders 💊</h1>

      {medicines.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.patient}</h3>

          <p>Medicine: {item.medicine}</p>

          <p>Timing: {item.timing}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Completed" ? "#28a745" : "#ff9800",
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

export default MedicineReminderScreen;
