import React from "react";

import BottomNav from "../components/BottomNav";

function GovernmentSchemeScreen() {
  const schemes = [
    {
      scheme: "Ayushman Bharat (PM-JAY)",
      eligibility:
        "Families below poverty line eligible for healthcare coverage.",
    },

    {
      scheme: "Janani Suraksha Yojana",
      eligibility: "Pregnant women eligible for maternal healthcare benefits.",
    },

    {
      scheme: "Poshan Abhiyaan",
      eligibility:
        "Children and pregnant women eligible for nutrition support.",
    },

    {
      scheme: "Senior Citizen Healthcare Scheme",
      eligibility:
        "Elderly citizens eligible for healthcare monitoring support.",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Government Healthcare Schemes 🏛️</h1>

      {schemes.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.scheme}</h3>

          <p>{item.eligibility}</p>

          <button style={styles.button}>Check Eligibility</button>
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
    lineHeight: "1.8",
  },

  button: {
    marginTop: "15px",
    padding: "10px 16px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
  },
};

export default GovernmentSchemeScreen;
