import React from "react";
import { useNavigate } from "react-router-dom";

import { FaHome, FaUsers, FaBell, FaChartBar, FaUser } from "react-icons/fa";

function BottomNav() {
  const navigate = useNavigate();

  return (
    <div style={styles.navbar}>
      <div style={styles.item} onClick={() => navigate("/dashboard")}>
        <FaHome size={22} />
        <p>Home</p>
      </div>

      <div style={styles.item} onClick={() => navigate("/patient-list")}>
        <FaUsers size={22} />
        <p>Patients</p>
      </div>

      <div style={styles.item} onClick={() => navigate("/notifications")}>
        <FaBell size={22} />
        <p>Alerts</p>
      </div>

      <div style={styles.item} onClick={() => navigate("/analytics")}>
        <FaChartBar size={22} />
        <p>Analytics</p>
      </div>

      <div style={styles.item} onClick={() => navigate("/profile")}>
        <FaUser size={22} />
        <p>Profile</p>
      </div>
    </div>
  );
}

const styles = {
  navbar: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    height: "70px",
    backgroundColor: "#ffffff",
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    borderTop: "1px solid #ddd",
    boxShadow: "0px -2px 10px rgba(0,0,0,0.1)",
    zIndex: 1000,
  },

  item: {
    textAlign: "center",
    color: "#021B4D",
    cursor: "pointer",
    fontSize: "12px",
  },
};

export default BottomNav;
