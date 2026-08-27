import React from "react";
import Card from "../ui/Card";
import {
  FiUsers,
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertOctagon,
  FiHeart,
  FiSmile,
  FiDroplet,
  FiActivity,
  FiTrendingUp,
} from "react-icons/fi";

const AiStatCards = ({ metrics }) => {
  const cards = [
    {
      title: "Total Patients Analyzed",
      value: metrics?.totalAnalyzed || 0,
      subtext: "AI clinical assessments run",
      icon: <FiUsers />,
      color: "#1976D2",
      bgColor: "#E3F2FD",
    },
    {
      title: "Low Risk Patients",
      value: metrics?.lowRisk || 0,
      subtext: "Stable physiological vitals",
      icon: <FiCheckCircle />,
      color: "#4CAF50",
      bgColor: "#E8F5E9",
    },
    {
      title: "Medium Risk Patients",
      value: metrics?.moderateRisk || 0,
      subtext: "Requires PHC monitoring",
      icon: <FiAlertTriangle />,
      color: "#FF9800",
      bgColor: "#FFF3E0",
    },
    {
      title: "High Risk Patients",
      value: metrics?.highRisk || 0,
      subtext: "Urgent referral required",
      icon: <FiAlertOctagon />,
      color: "#F44336",
      bgColor: "#FFEBEE",
    },
    {
      title: "Pregnancy Risk Cases",
      value: metrics?.maternalRisk || 0,
      subtext: "High-risk pregnancy cohort",
      icon: <FiHeart />,
      color: "#9C27B0",
      bgColor: "#F3E5F5",
    },
    {
      title: "Child Malnutrition Risk",
      value: metrics?.childRisk || 0,
      subtext: "SAM/MAM growth alerts",
      icon: <FiSmile />,
      color: "#ED6C02",
      bgColor: "#FFF4E5",
    },
    {
      title: "Anemia Risk Cases",
      value: metrics?.anemiaRisk || 0,
      subtext: "Hb < 11.0 g/dL cases",
      icon: <FiDroplet />,
      color: "#E91E63",
      bgColor: "#FCE4EC",
    },
    {
      title: "Hypertension Risk",
      value: metrics?.htnRisk || 0,
      subtext: "BP >= 140/90 mmHg",
      icon: <FiActivity />,
      color: "#0288D1",
      bgColor: "#E1F5FE",
    },
    {
      title: "Diabetes Risk",
      value: metrics?.diabetesRisk || 0,
      subtext: "Fasting sugar >= 126 mg/dL",
      icon: <FiTrendingUp />,
      color: "#009688",
      bgColor: "#E0F2F1",
    },
  ];

  return (
    <div style={styles.gridContainer}>
      {cards.map((card, idx) => (
        <Card key={idx} hoverable style={styles.statCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>{card.title}</span>
            <div
              style={{
                ...styles.iconWrapper,
                backgroundColor: card.bgColor,
                color: card.color,
              }}
            >
              {card.icon}
            </div>
          </div>
          <div style={{ ...styles.cardValue, color: card.color }}>
            {card.value}
          </div>
          <div style={styles.cardSubtext}>{card.subtext}</div>
        </Card>
      ))}
    </div>
  );
};

const styles = {
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
    gap: "14px",
    marginBottom: "24px",
  },
  statCard: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "16px 18px",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "10px",
  },
  cardTitle: {
    fontSize: "12.5px",
    fontWeight: "700",
    color: "#546E7A",
    lineHeight: "1.3",
  },
  iconWrapper: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    flexShrink: 0,
  },
  cardValue: {
    fontSize: "26px",
    fontWeight: "800",
    margin: "2px 0",
    letterSpacing: "-0.5px",
  },
  cardSubtext: {
    fontSize: "10.5px",
    color: "#90A4AE",
    fontWeight: "600",
  },
};

export default AiStatCards;
