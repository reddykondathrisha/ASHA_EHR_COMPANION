import React from "react";

function ANCVisitScreen() {
  return (
    <div style={styles.container}>
      <h1>ANC Visits</h1>

      <div style={styles.card}>Visit 1 Completed ✅</div>

      <div style={styles.card}>Visit 2 Pending ⏳</div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    padding: "40px",
    backgroundColor: "#eef2f7",
  },

  card: {
    backgroundColor: "white",
    padding: "20px",
    margin: "15px 0",
    borderRadius: "10px",
  },
};

export default ANCVisitScreen;
