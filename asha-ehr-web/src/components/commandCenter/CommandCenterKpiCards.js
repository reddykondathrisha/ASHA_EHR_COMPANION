import React from "react";
import Card from "../ui/Card";
import {
  FiUsers,
  FiHeart,
  FiSmile,
  FiShield,
  FiActivity,
  FiCalendar,
} from "react-icons/fi";

const CommandCenterKpiCards = ({ summary = {} }) => {
  const cards = [
    {
      title: "TOTAL PATIENTS",
      value: summary.totalPatients ?? 0,
      trend: "Live",
      sub: "Active village population",
      icon: <FiUsers />,
      color: "#1976D2",
      bg: "#E3F2FD",
      sparkline: "M0 15 Q 10 5, 20 12 T 40 5 T 60 15",
    },
    {
      title: "PREGNANT WOMEN",
      value: summary.pregnantWomen ?? summary.totalPregnant ?? 0,
      trend: "Active ANC",
      sub: "Active pregnancy monitoring",
      icon: <FiHeart />,
      color: "#E91E63",
      bg: "#FCE4EC",
      sparkline: "M0 12 Q 15 3, 30 14 T 60 8",
    },
    {
      title: "CHILDREN (0-5 YRS)",
      value: summary.childRecords ?? summary.totalChildren ?? 0,
      trend: "Roster",
      sub: "Pediatric care roster",
      icon: <FiSmile />,
      color: "#4CAF50",
      bg: "#E8F5E9",
      sparkline: "M0 10 Q 15 15, 30 5 T 60 12",
    },
    {
      title: "VACCINATIONS DUE TODAY",
      value: summary.vaccinationsDueToday ?? summary.vacDueToday ?? 0,
      trend: "Pending",
      sub: "Field doses due today",
      icon: <FiShield />,
      color: "#FF9800",
      bg: "#FFF3E0",
      sparkline: "M0 18 Q 15 10, 30 4 T 60 2",
    },
    {
      title: "HOME VISITS TODAY",
      value: summary.todaysVisits ?? summary.homeVisitsToday ?? 0,
      trend: "Scheduled",
      sub: "Doorstep field visits today",
      icon: <FiCalendar />,
      color: "#009688",
      bg: "#E0F2F1",
      sparkline: "M0 15 Q 15 8, 30 12 T 60 4",
    },
    {
      title: "HIGH RISK PATIENTS",
      value: summary.aiHighRiskPatients ?? summary.highRiskPregnancies ?? summary.highRiskPatients ?? 0,
      trend: "Watch",
      sub: "Severe BP / Hb / AI alert",
      icon: <FiActivity />,
      color: "#D32F2F",
      bg: "#FFCDD2",
      sparkline: "M0 18 Q 15 10, 30 6 T 60 2",
    },
    {
      title: "FOLLOW-UPS DUE TODAY",
      value: summary.followupsDueToday ?? summary.followupsDue ?? 0,
      trend: "Due Today",
      sub: "Doorstep checkup list",
      icon: <FiCalendar />,
      color: "#ED6C02",
      bg: "#FFF4E5",
      sparkline: "M0 16 Q 15 12, 30 8 T 60 3",
    },
    {
      title: "MALNOURISHED CHILDREN",
      value: summary.malnourishedChildren ?? 0,
      trend: "SAM / MAM",
      sub: "Nutritional monitoring",
      icon: <FiSmile />,
      color: "#78909C",
      bg: "#ECEFF1",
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
                backgroundColor: card.bg,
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
                ...styles.trendBadge,
                backgroundColor: card.color === "#F44336" || card.color === "#D32F2F" ? "#FFEBEE" : "#E8F5E9",
                color: card.color === "#F44336" || card.color === "#D32F2F" ? "#C62828" : "#2E7D32",
              }}
            >
              {card.trend}
            </span>
          </div>

          <div style={styles.cardFooter}>
            <span style={styles.cardSub}>{card.sub}</span>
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
  trendBadge: {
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
  cardSub: {
    fontSize: "10.5px",
    color: "#90A4AE",
    fontWeight: "600",
  },
  sparklineSvg: {
    width: "50px",
    height: "18px",
  },
};

export default CommandCenterKpiCards;
