import React from "react";
import { FiCheckCircle, FiClock, FiCalendar, FiAlertTriangle } from "react-icons/fi";

const HomeVisitsSummaryCards = ({
  visitsToday = 0,
  upcomingFollowUps = 0,
  dueToday = 0,
  overdueFollowUps = 0,
  activeTab = "All",
  onTabSelect = () => {}
}) => {
  const cards = [
    {
      id: "visitsToday",
      title: "Visits Today",
      count: visitsToday,
      subtext: "Visits completed today",
      icon: <FiCheckCircle style={{ fontSize: "22px", color: "#2E7D32" }} />,
      bgColor: "#E8F5E9",
      borderColor: "#A5D6A7",
      textColor: "#1B5E20",
    },
    {
      id: "upcomingFollowUps",
      title: "Upcoming Follow-ups",
      count: upcomingFollowUps,
      subtext: "Scheduled in coming days",
      icon: <FiCalendar style={{ fontSize: "22px", color: "#0284C7" }} />,
      bgColor: "#E0F2FE",
      borderColor: "#BAE6FD",
      textColor: "#0369A1",
    },
    {
      id: "dueToday",
      title: "Due Today",
      count: dueToday,
      subtext: "Follow-ups due today",
      icon: <FiClock style={{ fontSize: "22px", color: "#ED6C02" }} />,
      bgColor: "#FFF3E0",
      borderColor: "#FFE0B2",
      textColor: "#E65100",
    },
    {
      id: "overdueFollowUps",
      title: "Overdue Follow-ups",
      count: overdueFollowUps,
      subtext: "Action required immediately",
      icon: <FiAlertTriangle style={{ fontSize: "22px", color: "#D32F2F" }} />,
      bgColor: "#FFEBEE",
      borderColor: "#FFCDD2",
      textColor: "#B71C1C",
    },
  ];

  return (
    <div style={styles.grid} className="responsive-grid-4">
      {cards.map((card) => {
        const isSelected = activeTab === card.id;
        return (
          <div
            key={card.id}
            onClick={() => onTabSelect(card.id)}
            style={{
              ...styles.card,
              borderLeft: `5px solid ${card.textColor}`,
              boxShadow: isSelected ? `0 6px 18px rgba(0,0,0,0.12)` : `0 2px 8px rgba(0,0,0,0.04)`,
              transform: isSelected ? "translateY(-2px)" : "none",
            }}
          >
            <div style={styles.cardHeader}>
              <div style={{ ...styles.iconWrap, backgroundColor: card.bgColor, border: `1px solid ${card.borderColor}` }}>
                {card.icon}
              </div>
              <span style={{ ...styles.countBadge, color: card.textColor, backgroundColor: card.bgColor }}>
                {card.count}
              </span>
            </div>
            <div style={styles.cardContent}>
              <h3 style={styles.cardTitle}>{card.title}</h3>
              <p style={styles.cardSubtext}>{card.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "18px 20px",
    border: "1px solid #E2E8F0",
    cursor: "pointer",
    transition: "all 0.2s ease-in-out",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  iconWrap: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  countBadge: {
    fontSize: "24px",
    fontWeight: "800",
    padding: "2px 12px",
    borderRadius: "20px",
  },
  cardContent: {
    display: "flex",
    flexDirection: "column",
  },
  cardTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#1E293B",
    margin: "0 0 4px 0",
  },
  cardSubtext: {
    fontSize: "12px",
    color: "#64748B",
    margin: 0,
  },
};

export default HomeVisitsSummaryCards;
