import React from "react";

import BottomNav from "../components/BottomNav";

function AppointmentScreen() {
  const appointments = [
    {
      patient: "Sita",
      doctor: "Dr. Ramesh",
      date: "20 May 2026",
      time: "10:00 AM",
      status: "Confirmed",
    },

    {
      patient: "Rahul",
      doctor: "Dr. Priya",
      date: "22 May 2026",
      time: "02:30 PM",
      status: "Pending",
    },

    {
      patient: "Lakshmi",
      doctor: "Dr. Suresh",
      date: "25 May 2026",
      time: "11:15 AM",
      status: "Completed",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Appointment Scheduling 📅</h1>

      {appointments.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.patient}</h3>

          <p>Doctor: {item.doctor}</p>

          <p>Date: {item.date}</p>

          <p>Time: {item.time}</p>

          <div
            style={{
              ...styles.status,

              backgroundColor:
                item.status === "Completed"
                  ? "#28a745"
                  : item.status === "Confirmed"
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

export default AppointmentScreen;
