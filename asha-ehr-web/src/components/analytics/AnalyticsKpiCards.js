import React from "react";
import Card from "../ui/Card";
import {
  FiUsers,
  FiHeart,
  FiSmile,
  FiShield,
  FiClock,
  FiVideo,
  FiAlertOctagon,
  FiCpu,
  FiTrendingUp,
  FiCalendar,
} from "react-icons/fi";

const AnalyticsKpiCards = ({ summary = {} }) => {
  const cards = [
    {
      title: "Total Registered Patients",
      value: summary.totalPatients || 85,
      change: "+12.4%",
      subtext: "Total village healthcare population",
      icon: <FiUsers />,
      color: "#1976D2",
      bgColor: "#E3F2FD",
      sparkline: "M0 15 Q 10 5, 20 12 T 40 5 T 60 15",
    },
    {
      title: "Total Pregnant Women",
      value: summary.totalPregnant ?? 0,
      change: "+8.3%",
      subtext: "Active ANC registered cases",
      icon: <FiHeart />,
      color: "#E91E63",
      bgColor: "#FCE4EC",
      sparkline: "M0 12 Q 15 3, 30 14 T 60 8",
    },
    {
      title: "Total Children (0-5 Yrs)",
      value: summary.totalChildren || 28,
      change: "+5.1%",
      subtext: "Pediatric growth monitoring",
      icon: <FiSmile />,
      color: "#4CAF50",
      bgColor: "#E8F5E9",
      sparkline: "M0 10 Q 15 15, 30 5 T 60 12",
    },
    {
      title: "Vaccinations Completed",
      value: summary.vacCompleted || 64,
      change: "+94.2%",
      subtext: "Immunization doses administered",
      icon: <FiShield />,
      color: "#0288D1",
      bgColor: "#E0F7FA",
      sparkline: "M0 18 Q 15 10, 30 4 T 60 2",
    },
    {
      title: "Vaccinations Pending",
      value: summary.vacPending || 12,
      change: "-3.2%",
      subtext: "Overdue immunization follow-ups",
      icon: <FiClock />,
      color: "#FF9800",
      bgColor: "#FFF3E0",
      sparkline: "M0 5 Q 15 12, 30 15 T 60 18",
    },
    {
      title: "Telemedicine Consultations",
      value: summary.telemedConsults || 32,
      change: "+18.6%",
      subtext: "Completed MO video calls",
      icon: <FiVideo />,
      color: "#009688",
      bgColor: "#E0F2F1",
      sparkline: "M0 15 Q 15 8, 30 12 T 60 4",
    },
    {
      title: "High-Risk Patients",
      value: summary.highRiskPatients || 9,
      change: "-1.5%",
      subtext: "Critical BP / ANC / Hb alerts",
      icon: <FiAlertOctagon />,
      color: "#F44336",
      bgColor: "#FFEBEE",
      sparkline: "M0 8 Q 15 16, 30 6 T 60 10",
    },
    {
      title: "AI Risk Predictions",
      value: summary.aiPredictionsCount || 18,
      change: "+24.0%",
      subtext: "AI clinical assessments run",
      icon: <FiCpu />,
      color: "#0D47A1",
      bgColor: "#E1F5FE",
      sparkline: "M0 18 Q 15 10, 30 6 T 60 2",
    },
    {
      title: "Monthly Growth Rate",
      value: `${summary.monthlyGrowth || 14.8}%`,
      change: "+2.1%",
      subtext: "New patient intake trend",
      icon: <FiTrendingUp />,
      color: "#9C27B0",
      bgColor: "#F3E5F5",
      sparkline: "M0 16 Q 15 12, 30 8 T 60 3",
    },
    {
      title: "Follow-up Visits Due",
      value: summary.followupDue || 11,
      change: "Urgent",
      subtext: "Scheduled ASHA home visits",
      icon: <FiCalendar />,
      color: "#ED6C02",
      bgColor: "#FFF4E5",
      sparkline: "M0 8 Q 15 14, 30 10 T 60 16",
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

          <div style={styles.valueRow}>
            <span style={{ ...styles.cardValue, color: card.color }}>
              {card.value}
            </span>
            <span
              style={{
                ...styles.changeBadge,
                backgroundColor: card.change.startsWith("-") ? "#FFEBEE" : "#E8F5E9",
                color: card.change.startsWith("-") ? "#C62828" : "#2E7D32",
              }}
            >
              {card.change}
            </span>
          </div>

          <div style={styles.cardFooter}>
            <span style={styles.cardSubtext}>{card.subtext}</span>
            {/* SVG Sparkline */}
            <svg style={styles.sparklineSvg} viewBox="0 0 60 20">
              <path
                d={card.sparkline}
                fill="none"
                stroke={card.color}
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </Card>
      ))}
    </div>
  );
};

const styles = {
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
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
    fontSize: "12px",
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
  valueRow: {
    display: "flex",
    alignItems: "baseline",
    gap: "8px",
    marginBottom: "4px",
  },
  cardValue: {
    fontSize: "26px",
    fontWeight: "800",
    letterSpacing: "-0.5px",
  },
  changeBadge: {
    fontSize: "10.5px",
    fontWeight: "800",
    padding: "2px 6px",
    borderRadius: "6px",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardSubtext: {
    fontSize: "10.5px",
    color: "#90A4AE",
    fontWeight: "600",
  },
  sparklineSvg: {
    width: "50px",
    height: "18px",
  },
};

export default AnalyticsKpiCards;
