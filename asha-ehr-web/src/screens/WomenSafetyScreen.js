import React from "react";

import BottomNav from "../components/BottomNav";

function WomenSafetyScreen() {
  const tips = [
    {
      title: "Emergency Helpline",
      description: "Dial 1091 for women emergency support services.",
    },

    {
      title: "Quick SOS Access",
      description: "Use emergency alert systems during unsafe situations.",
    },

    {
      title: "Healthcare Support",
      description:
        "ASHA workers can assist women facing health or safety emergencies.",
    },

    {
      title: "Safety Awareness",
      description:
        "Avoid isolated areas and stay connected with trusted contacts.",
    },
  ];

  const sendSOS = () => {
    alert("🚨 Emergency SOS Alert Sent Successfully!");
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Women Safety Support 🚨</h1>

      <button style={styles.sosButton} onClick={sendSOS}>
        SEND SOS ALERT
      </button>

      {tips.map((item, index) => (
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

  sosButton: {
    width: "100%",
    padding: "18px",
    backgroundColor: "#ff1f1f",
    color: "white",
    border: "none",
    borderRadius: "15px",
    fontSize: "18px",
    fontWeight: "bold",
    cursor: "pointer",
    marginBottom: "25px",
    boxShadow: "0px 4px 12px rgba(255,0,0,0.3)",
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

export default WomenSafetyScreen;
