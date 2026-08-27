import React from "react";

function PregnancyTrackingScreen() {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>Pregnancy Tracking</h1>

        <p>Patient: Lakshmi</p>

        <p>Month: 6</p>

        <p>Risk Level: Low</p>

        <p>Next Checkup: 15 May 2026</p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#eef2f7",
  },

  card: {
    backgroundColor: "white",
    padding: "40px",
    borderRadius: "15px",
    width: "400px",
    lineHeight: "2",
  },
};

export default PregnancyTrackingScreen;
