import React from "react";
import {
  FiHeart,
  FiAlertTriangle,
  FiCalendar,
  FiSmile,
  FiClock,
} from "react-icons/fi";

const MaternalStatCards = ({
  totalPregnant = 0,
  highRiskCount = 0,
  ancVisitsDue = 0,
  deliveriesThisMonth = 0,
  followupsDue = 0,
}) => {
  const highRiskPercent = totalPregnant ? Math.round((highRiskCount / totalPregnant) * 100) : 0;
  const ancDuePercent = totalPregnant ? Math.round((ancVisitsDue / totalPregnant) * 100) : 0;

  const cardsData = [
    {
      id: "total",
      title: "Total Pregnant Women",
      count: totalPregnant,
      subtext: "Active Pregnancy Registrations",
      icon: <FiHeart />,
      bgColor: "#FCE4EC",
      color: "#C2185B",
      badge: "Maternal EHRs",
      badgeBg: "#FCE4EC",
      badgeText: "#AD1457",
      progress: 100,
    },
    {
      id: "highrisk",
      title: "High Risk Pregnancies",
      count: highRiskCount,
      subtext: `${highRiskPercent}% require close clinical watch`,
      icon: <FiAlertTriangle />,
      bgColor: "#FFEBEE",
      color: "#D32F2F",
      badge: "Urgent Watch",
      badgeBg: "#FFEBEE",
      badgeText: "#C62828",
      progress: highRiskPercent,
    },
    {
      id: "ancdue",
      title: "ANC Visits Due",
      count: ancVisitsDue,
      subtext: `${ancDuePercent}% pending ANC 1-4 visits`,
      icon: <FiCalendar />,
      bgColor: "#FFF3E0",
      color: "#EF6C00",
      badge: "ANC Checkup",
      badgeBg: "#FFF3E0",
      badgeText: "#E65100",
      progress: ancDuePercent,
    },
    {
      id: "deliveries",
      title: "Deliveries This Month",
      count: deliveriesThisMonth,
      subtext: "Expected or completed EDD",
      icon: <FiSmile />,
      bgColor: "#E8F5E9",
      color: "#2E7D32",
      badge: "EDD This Month",
      badgeBg: "#E8F5E9",
      badgeText: "#1B5E20",
      progress: 100,
    },
    {
      id: "followups",
      title: "Follow-ups Due",
      count: followupsDue,
      subtext: "IFA / BP / Hb checkups pending",
      icon: <FiClock />,
      bgColor: "#E3F2FD",
      color: "#1976D2",
      badge: "ASHA Follow-up",
      badgeBg: "#E3F2FD",
      badgeText: "#1565C0",
      progress: 100,
    },
  ];

  return (
    <div style={styles.grid}>
      {cardsData.map((card) => (
        <div key={card.id} style={styles.card}>
          <div style={styles.cardHeader}>
            <div
              style={{
                ...styles.iconContainer,
                backgroundColor: card.bgColor,
                color: card.color,
              }}
            >
              {card.icon}
            </div>
            <span
              style={{
                ...styles.badge,
                backgroundColor: card.badgeBg,
                color: card.badgeText,
              }}
            >
              {card.badge}
            </span>
          </div>

          <div style={styles.countRow}>
            <span style={styles.countNumber}>{card.count}</span>
          </div>

          <div style={styles.cardTitle}>{card.title}</div>
          <div style={styles.subtext}>{card.subtext}</div>

          {/* Micro Progress Bar */}
          <div style={styles.progressTrack}>
            <div
              style={{
                ...styles.progressBar,
                width: `${Math.min(100, Math.max(5, card.progress))}%`,
                backgroundColor: card.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "28px",
  },
  card: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "18px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  iconContainer: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },
  badge: {
    fontSize: "10px",
    fontWeight: "700",
    padding: "3px 7px",
    borderRadius: "6px",
    letterSpacing: "0.2px",
  },
  countRow: {
    display: "flex",
    alignItems: "baseline",
    marginBottom: "2px",
  },
  countNumber: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#102A43",
    lineHeight: "1",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#486581",
    marginBottom: "3px",
  },
  subtext: {
    fontSize: "11px",
    color: "#627D98",
    marginBottom: "10px",
  },
  progressTrack: {
    height: "4px",
    width: "100%",
    backgroundColor: "#F0F4F8",
    borderRadius: "2px",
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: "2px",
    transition: "width 0.5s ease",
  },
};

export default MaternalStatCards;
