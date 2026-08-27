import React from "react";
import Card from "../ui/Card";
import {
  FiUserPlus,
  FiHeart,
  FiSmile,
  FiShield,
  FiCpu,
  FiBarChart2,
  FiZap,
  FiCalendar,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const CommandCenterQuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    { title: "Add Patient", route: "/add-patient", icon: <FiUserPlus />, color: "#1976D2", bg: "#E3F2FD" },
    { title: "Add Maternal Record", route: "/add-maternal", icon: <FiHeart />, color: "#E91E63", bg: "#FCE4EC" },
    { title: "Add Child Record", route: "/add-child", icon: <FiSmile />, color: "#4CAF50", bg: "#E8F5E9" },
    { title: "Record Vaccination", route: "/vaccination", icon: <FiShield />, color: "#FF9800", bg: "#FFF3E0" },
    { title: "Record Home Visit", route: "/home-visits", icon: <FiCalendar />, color: "#009688", bg: "#E0F2F1" },
    { title: "Run AI Risk Prediction", route: "/ai-health-prediction", icon: <FiCpu />, color: "#0D47A1", bg: "#E1F5FE" },
    { title: "View Analytics", route: "/reports", icon: <FiBarChart2 />, color: "#9C27B0", bg: "#F3E5F5" },
  ];

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <FiZap style={{ fontSize: "18px", color: "#FF9800" }} />
        <h3 style={styles.title}>Operational Quick Action Launcher</h3>
      </div>

      <div style={styles.grid}>
        {actions.map((act, idx) => (
          <button
            key={idx}
            style={styles.actionBtn}
            onClick={() => navigate(act.route)}
          >
            <div style={{ ...styles.iconBadge, backgroundColor: act.bg, color: act.color }}>
              {act.icon}
            </div>
            <span style={styles.btnTitle}>{act.title}</span>
          </button>
        ))}
      </div>
    </Card>
  );
};

const styles = {
  card: {
    padding: "20px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "1px solid #ECEFF1",
  },
  title: {
    fontSize: "15.5px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "12px",
  },
  actionBtn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "14px 10px",
    borderRadius: "12px",
    border: "1px solid #ECEFF1",
    backgroundColor: "#F4F8FC",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  iconBadge: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    marginBottom: "8px",
  },
  btnTitle: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#37474F",
    textAlign: "center",
  },
};

export default CommandCenterQuickActions;
