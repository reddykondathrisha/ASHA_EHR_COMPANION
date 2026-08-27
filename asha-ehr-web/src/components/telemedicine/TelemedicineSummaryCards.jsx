import React, { useState } from "react";
import { FaCalendarAlt, FaCheckCircle, FaClock, FaShareSquare } from "react-icons/fa";

const TelemedicineSummaryCards = ({
  totalCount = 0,
  completedCount = 0,
  pendingCount = 0,
  referredCount = 0
}) => {
  const [hoveredCard, setHoveredCard] = useState(null);

  const cards = [
    {
      id: 1,
      label: "Total Consultations",
      value: totalCount,
      subtext: "All clinical consultation requests",
      icon: FaCalendarAlt,
      color: "#1976D2",
      bgGradient: "linear-gradient(135deg, #E3F2FD 0%, #FFFFFF 100%)",
      borderLeft: "5px solid #1976D2"
    },
    {
      id: 2,
      label: "Pending Review",
      value: pendingCount,
      subtext: "Awaiting doctor clinical assessment",
      icon: FaClock,
      color: "#ED6C02",
      bgGradient: "linear-gradient(135deg, #FFF3E0 0%, #FFFFFF 100%)",
      borderLeft: "5px solid #ED6C02"
    },
    {
      id: 3,
      label: "Completed",
      value: completedCount,
      subtext: "Doctor assessment & advice completed",
      icon: FaCheckCircle,
      color: "#2E7D32",
      bgGradient: "linear-gradient(135deg, #E8F5E9 0%, #FFFFFF 100%)",
      borderLeft: "5px solid #2E7D32"
    },
    {
      id: 4,
      label: "Referred Cases",
      value: referredCount,
      subtext: "Referred to PHC / CHC / Specialist",
      icon: FaShareSquare,
      color: "#C62828",
      bgGradient: "linear-gradient(135deg, #FFEBEE 0%, #FFFFFF 100%)",
      borderLeft: "5px solid #C62828"
    }
  ];

  return (
    <div style={styles.grid}>
      {cards.map((card) => {
        const Icon = card.icon;
        const isHovered = hoveredCard === card.id;

        return (
          <div
            key={card.id}
            style={{
              ...styles.card,
              background: card.bgGradient,
              borderLeft: card.borderLeft,
              transform: isHovered ? "translateY(-4px)" : "translateY(0)",
              boxShadow: isHovered
                ? "0 12px 24px rgba(0, 0, 0, 0.08)"
                : "0 4px 16px rgba(0, 0, 0, 0.04)"
            }}
            onMouseEnter={() => setHoveredCard(card.id)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div style={styles.cardHeader}>
              <span style={styles.cardLabel}>{card.label}</span>
              <div
                style={{
                  ...styles.iconWrapper,
                  backgroundColor: `${card.color}15`,
                  color: card.color
                }}
              >
                <Icon size={20} />
              </div>
            </div>

            <div style={styles.valueRow}>
              <h2 style={{ ...styles.cardValue, color: card.color }}>{card.value}</h2>
            </div>

            <p style={styles.subtext}>{card.subtext}</p>
          </div>
        );
      })}
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "20px",
    marginBottom: "28px"
  },
  card: {
    borderRadius: "14px",
    padding: "20px 22px",
    transition: "all 0.25s ease",
    border: "1px solid rgba(0,0,0,0.05)",
    boxSizing: "border-box"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px"
  },
  cardLabel: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#546E7A",
    textTransform: "uppercase",
    letterSpacing: "0.5px"
  },
  iconWrapper: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  valueRow: {
    display: "flex",
    alignItems: "baseline",
    gap: "10px",
    marginBottom: "6px"
  },
  cardValue: {
    fontSize: "30px",
    fontWeight: "800",
    margin: 0,
    lineHeight: 1.1
  },
  subtext: {
    fontSize: "12px",
    color: "#78909C",
    margin: 0,
    fontWeight: "500"
  }
};

export default TelemedicineSummaryCards;
