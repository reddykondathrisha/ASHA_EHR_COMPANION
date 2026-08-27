import React from "react";

import BottomNav from "../components/BottomNav";

function MentalHealthScreen() {
  const mentalHealthData = [
    {
      title: "Stress Management",
      description:
        "Practice breathing exercises and maintain healthy daily routines.",
    },

    {
      title: "Counseling Support",
      description:
        "Patients experiencing anxiety or depression should seek counseling support.",
    },

    {
      title: "Mental Wellness",
      description:
        "Regular physical activity and social support improve mental health.",
    },

    {
      title: "Emergency Support",
      description:
        "Mental health emergency helpline support available for critical cases.",
    },
  ];

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Mental Health Support 🧠</h1>

      {mentalHealthData.map((item, index) => (
        <div key={index} style={styles.card}>
          <h3>{item.title}</h3>

          <p>{item.description}</p>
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
};

export default MentalHealthScreen;
