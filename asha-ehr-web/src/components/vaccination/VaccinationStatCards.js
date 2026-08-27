import React from "react";
import Card from "../ui/Card";
import {
  FiUsers,
  FiClock,
  FiCalendar,
  FiCheckCircle,
  FiAlertTriangle,
  FiAward,
} from "react-icons/fi";

const VaccinationStatCards = ({ metrics, statusFilter = "all", onStatusSelect }) => {
  const cards = [
    {
      id: "all",
      title: "Total Children Registered",
      value: metrics?.totalChildren || 0,
      subtext: "Child health baseline cohort",
      icon: <FiUsers />,
      color: "#1976D2",
      bgColor: "#E3F2FD",
    },
    {
      id: "Due Today",
      title: "Vaccinations Due Today",
      value: metrics?.dueToday || 0,
      subtext: "Action required today",
      icon: <FiClock />,
      color: "#FF9800",
      bgColor: "#FFF3E0",
    },
    {
      id: "Upcoming",
      title: "Upcoming Vaccinations",
      value: metrics?.upcoming || 0,
      subtext: "Scheduled in next 30 days",
      icon: <FiCalendar />,
      color: "#0288D1",
      bgColor: "#E1F5FE",
    },
    {
      id: "Completed",
      title: "Completed Doses",
      value: metrics?.completed || 0,
      subtext: "Successfully administered",
      icon: <FiCheckCircle />,
      color: "#4CAF50",
      bgColor: "#E8F5E9",
    },
    {
      id: "Overdue",
      title: "Overdue / Missed",
      value: metrics?.overdue || 0,
      subtext: "High risk dropout gap",
      icon: <FiAlertTriangle />,
      color: "#F44336",
      bgColor: "#FFEBEE",
    },
    {
      id: "Completed",
      title: "Fully Immunized Children",
      value: metrics?.fullyImmunized || 0,
      subtext: "Completed UIP full cycle",
      icon: <FiAward />,
      color: "#7B1FA2",
      bgColor: "#F3E5F5",
    },
  ];

  return (
    <div style={styles.gridContainer}>
      {cards.map((card, idx) => {
        const isActive = statusFilter === card.id;
        return (
          <Card
            key={idx}
            hoverable
            onClick={() => onStatusSelect && onStatusSelect(card.id)}
            style={{
              ...styles.statCard,
              cursor: "pointer",
              border: isActive ? `2px solid ${card.color}` : "1px solid #E0E0E0",
              boxShadow: isActive ? "0 4px 12px rgba(0,0,0,0.12)" : "none",
            }}
          >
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
        );
      })}
    </div>
  );
};

const styles = {
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  statCard: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "20px",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#546E7A",
    lineHeight: "1.3",
  },
  iconWrapper: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    flexShrink: 0,
  },
  cardValue: {
    fontSize: "28px",
    fontWeight: "800",
    margin: "4px 0",
    letterSpacing: "-0.5px",
  },
  cardSubtext: {
    fontSize: "11px",
    color: "#90A4AE",
    fontWeight: "500",
  },
};

export default VaccinationStatCards;
