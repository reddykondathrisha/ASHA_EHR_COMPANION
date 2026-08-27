import React from "react";
import {
  FaUserPlus,
  FaFemale,
  FaBaby,
  FaHospital,
  FaFilePdf,
  FaSyringe,
  FaRobot,
  FaChartPie,
  FaUsers,
} from "react-icons/fa";
import { FiZap, FiArrowRight } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const QuickActionCard = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: "Add Patient",
      desc: "Register new patient record",
      icon: <FaUserPlus style={{ fontSize: "22px" }} />,
      path: "/add-patient",
      color: "#1976D2",
      gradient: "linear-gradient(135deg, #1976D2 0%, #1565C0 100%)",
      lightBg: "#E3F2FD",
    },
    {
      title: "Register Mother",
      desc: "ANC registration & EDD",
      icon: <FaFemale style={{ fontSize: "22px" }} />,
      path: "/add-maternal",
      color: "#C2185B",
      gradient: "linear-gradient(135deg, #C2185B 0%, #AD1457 100%)",
      lightBg: "#FCE4EC",
    },
    {
      title: "Register Child",
      desc: "Newborn & 0-5 yr child",
      icon: <FaBaby style={{ fontSize: "22px" }} />,
      path: "/add-child",
      color: "#2E7D32",
      gradient: "linear-gradient(135deg, #2E7D32 0%, #1B5E20 100%)",
      lightBg: "#E8F5E9",
    },
    {
      title: "Vaccination",
      desc: "Schedule & log immunization",
      icon: <FaSyringe style={{ fontSize: "22px" }} />,
      path: "/vaccination",
      color: "#ED6C02",
      gradient: "linear-gradient(135deg, #ED6C02 0%, #E65100 100%)",
      lightBg: "#FFF3E0",
    },
    {
      title: "Home Visits & Follow-up",
      desc: "Record field visits & track care",
      icon: <FaHospital style={{ fontSize: "22px" }} />,
      path: "/home-visits",
      color: "#00ACC1",
      gradient: "linear-gradient(135deg, #00ACC1 0%, #00838F 100%)",
      lightBg: "#E0F7FA",
    },
    {
      title: "AI Health Risk",
      desc: "AI Risk Screening Engine",
      icon: <FaRobot style={{ fontSize: "22px" }} />,
      path: "/ai-health-prediction",
      color: "#8E24AA",
      gradient: "linear-gradient(135deg, #8E24AA 0%, #6A1B9A 100%)",
      lightBg: "#F3E5F5",
    },
    {
      title: "Analytics",
      desc: "Sub-center performance",
      icon: <FaChartPie style={{ fontSize: "22px" }} />,
      path: "/analytics",
      color: "#3949AB",
      gradient: "linear-gradient(135deg, #3949AB 0%, #283593 100%)",
      lightBg: "#E8EAF6",
    },
    {
      title: "Reports & PDF",
      desc: "Export Excel / PDF logs",
      icon: <FaFilePdf style={{ fontSize: "23px" }} />,
      path: "/reports",
      color: "#009688",
      gradient: "linear-gradient(135deg, #009688 0%, #00695C 100%)",
      lightBg: "#E0F2F1",
    },
    {
      title: "Patients Roster",
      desc: "Full patient directory",
      icon: <FaUsers style={{ fontSize: "23px" }} />,
      path: "/patients",
      color: "#1565C0",
      gradient: "linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)",
      lightBg: "#E3F2FD",
    },
  ];

  return (
    <div style={styles.container} className="no-print animate-fade-in">
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <div style={styles.zapIconBadge}>
            <FiZap style={{ color: "#FFFFFF", fontSize: 18 }} />
          </div>
          <div>
            <h2 style={styles.title}>⚡ Quick Actions & Field Workflows</h2>
            <span style={styles.subtext}>
              Instant one-click shortcuts for primary ASHA clinical operations
            </span>
          </div>
        </div>
      </div>

      <div style={styles.grid} className="mobile-quick-actions">
        {actions.map((item, idx) => (
          <div
            key={idx}
            style={{
              ...styles.card,
              borderTop: `4px solid ${item.color}`,
            }}
            className="glass-card btn-ripple"
            onClick={() => navigate(item.path)}
          >
            <div
              style={{
                ...styles.iconBox,
                background: item.gradient,
              }}
            >
              <span style={styles.iconInner}>{item.icon}</span>
            </div>

            <div style={styles.cardContent}>
              <h3 style={styles.cardTitle}>{item.title}</h3>
              <p style={styles.cardDesc}>{item.desc}</p>
            </div>

            <div
              style={{
                ...styles.btn,
                backgroundColor: item.lightBg,
                color: item.color,
              }}
            >
              <span>Open</span>
              <FiArrowRight style={{ marginLeft: 4 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "28px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    flexWrap: "wrap",
    gap: "10px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  zapIconBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #FF6F00 0%, #FF8F00 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(255, 111, 0, 0.3)",
  },
  title: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  subtext: {
    fontSize: "13px",
    color: "#546E7A",
    margin: "2px 0 0 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gridAutoRows: "1fr",
    gap: "14px",
    alignItems: "stretch",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "16px 12px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    overflow: "hidden",
    height: "100%",
    boxSizing: "border-box",
  },
  iconBox: {
    width: "48px",
    height: "48px",
    minWidth: "48px",
    minHeight: "48px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "12px",
    color: "#FFFFFF",
    fontSize: "22px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
    flexShrink: 0,
  },
  iconInner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },
  cardContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    flex: 1,
    width: "100%",
    marginBottom: "12px",
  },
  cardTitle: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 4px 0",
    lineHeight: "1.25",
    minHeight: "36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
  },
  cardDesc: {
    fontSize: "11px",
    color: "#78909C",
    margin: 0,
    lineHeight: "1.3",
    fontWeight: "500",
    textAlign: "center",
    minHeight: "28px",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
  },
  btn: {
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "800",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "auto",
    minHeight: "36px",
    width: "80%",
    transition: "all 0.2s ease",
    flexShrink: 0,
  },
};

export default QuickActionCard;
