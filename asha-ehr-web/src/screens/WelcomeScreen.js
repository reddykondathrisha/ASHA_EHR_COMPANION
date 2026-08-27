import React from "react";
import { useNavigate } from "react-router-dom";

function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <h1>Welcome to ASHA EHR</h1>

      <button style={styles.button} onClick={() => navigate("/login")}>
        Login
      </button>

      <button style={styles.button} onClick={() => navigate("/signup")}>
        Sign Up
      </button>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "20px",
    backgroundColor: "#f0f4f8",
  },

  button: {
    width: "200px",
    padding: "12px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
};

export default WelcomeScreen;
