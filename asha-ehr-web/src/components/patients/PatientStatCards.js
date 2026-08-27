import React from "react";
import { FiUsers, FiUser, FiUserCheck, FiCalendar } from "react-icons/fi";

const PatientStatCards = ({
  totalPatients = 0,
  malePatients = 0,
  femalePatients = 0,
  todayRegistrations = 0,
  otherPatients = 0,
}) => {
  const malePercent = totalPatients ? Math.round((malePatients / totalPatients) * 100) : 0;
  const femalePercent = totalPatients ? Math.round((femalePatients / totalPatients) * 100) : 0;

  const cardsData = [
    {
      id: "total",
      title: "Total Patients",
      count: totalPatients,
      subtext: "Active Health Records",
      icon: <FiUsers />,
      bgColor: "#E3F2FD",
      color: "#1976D2",
      badge: "Total EHRs",
      badgeBg: "#E3F2FD",
      badgeText: "#1565C0",
      progress: 100,
    },
    {
      id: "male",
      title: "Male Patients",
      count: malePatients,
      subtext: `${malePercent}% of total registered`,
      icon: <FiUser />,
      bgColor: "#E8F5E9",
      color: "#2E7D32",
      badge: "Male",
      badgeBg: "#E8F5E9",
      badgeText: "#1B5E20",
      progress: malePercent,
    },
    {
      id: "female",
      title: "Female Patients",
      count: femalePatients,
      subtext: `${femalePercent}% of total registered`,
      icon: <FiUserCheck />,
      bgColor: "#FCE4EC",
      color: "#C2185B",
      badge: "Female",
      badgeBg: "#FCE4EC",
      badgeText: "#AD1457",
      progress: femalePercent,
    },
    {
      id: "today",
      title: "Today's Registrations",
      count: todayRegistrations,
      subtext: "Added today by ASHA Worker",
      icon: <FiCalendar />,
      bgColor: "#FFF3E0",
      color: "#EF6C00",
      badge: "Today",
      badgeBg: "#FFF3E0",
      badgeText: "#E65100",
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
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
    marginBottom: "28px",
  },
  card: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  iconContainer: {
    width: "46px",
    height: "46px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
  },
  badge: {
    fontSize: "11px",
    fontWeight: "700",
    padding: "4px 8px",
    borderRadius: "6px",
    letterSpacing: "0.2px",
  },
  countRow: {
    display: "flex",
    alignItems: "baseline",
    marginBottom: "4px",
  },
  countNumber: {
    fontSize: "32px",
    fontWeight: "800",
    color: "#102A43",
    lineHeight: "1",
  },
  cardTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#486581",
    marginBottom: "4px",
  },
  subtext: {
    fontSize: "12px",
    color: "#627D98",
    marginBottom: "12px",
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

export default PatientStatCards;
