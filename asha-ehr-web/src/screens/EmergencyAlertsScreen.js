import React from "react";

function EmergencyAlertsScreen() {
  return (
    <div style={styles.container}>
      <h1>Emergency Alerts</h1>

      <div style={styles.alert}>High-risk pregnancy detected ⚠️</div>

      <div style={styles.alert}>Severe fever case reported 🚨</div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "40px",
    backgroundColor: "#eef2f7",
  },

  alert: {
    backgroundColor: "#ffdddd",
    padding: "20px",
    margin: "15px 0",
    borderRadius: "10px",
  },
};

export default EmergencyAlertsScreen;
