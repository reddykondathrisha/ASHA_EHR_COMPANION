import React from "react";
import {
  FiUsers,
  FiUserCheck,
  FiHeart,
  FiSmile,
  FiAlertTriangle,
  FiCalendar,
  FiActivity,
  FiShield,
  FiCheckCircle,
  FiClock,
  FiZap
} from "react-icons/fi";

const StatCards = ({ stats = {} }) => {
  const {
    totalPatients = 0,
    malePatients = 0,
    femalePatients = 0,
    totalMaternal = 0,
    highRiskMaternal = 0,
    totalChildren = 0,
    malnourishedCount = 0,
    pendingVaccines = 0,
    completedVaccines = 0,
    aiHighRiskCount = 0,
    totalConsultations = 0,
    todayVisits = 0,
    emergencyCount = 0,
  } = stats;

  const cardsData = [
    {
      id: "totalPatients",
      title: "Total Patients",
      count: totalPatients,
      subtext: "Registered in MongoDB EHR",
      icon: <FiUsers />,
      bgColor: "#E3F2FD",
      color: "#1976D2",
      badge: "Population",
      badgeColor: "#E3F2FD",
      badgeTextColor: "#1565C0",
    },
    {
      id: "malePatients",
      title: "Male Patients",
      count: malePatients,
      subtext: `${totalPatients ? Math.round((malePatients / totalPatients) * 100) : 0}% of Total Population`,
      icon: <FiUserCheck />,
      bgColor: "#E0F2FE",
      color: "#0288D1",
      badge: "Gender",
      badgeColor: "#E0F2FE",
      badgeTextColor: "#0369A1",
    },
    {
      id: "femalePatients",
      title: "Female Patients",
      count: femalePatients,
      subtext: `${totalPatients ? Math.round((femalePatients / totalPatients) * 100) : 0}% of Total Population`,
      icon: <FiUserCheck />,
      bgColor: "#FCE4EC",
      color: "#D81B60",
      badge: "Gender",
      badgeColor: "#FCE4EC",
      badgeTextColor: "#AD1457",
    },
    {
      id: "pregnantWomen",
      title: "Pregnant Women",
      count: totalMaternal,
      subtext: "Female Patients Marked Pregnant",
      icon: <FiHeart />,
      bgColor: "#F3E5F5",
      color: "#8E24AA",
      badge: "Maternal",
      badgeColor: "#F3E5F5",
      badgeTextColor: "#7B1FA2",
    },
    {
      id: "highRiskPregnancies",
      title: "High Risk Pregnancies",
      count: highRiskMaternal,
      subtext: "Urgent Obstetric Care",
      icon: <FiAlertTriangle />,
      bgColor: "#FFEBEE",
      color: "#D32F2F",
      badge: "High Priority",
      badgeColor: "#FFEBEE",
      badgeTextColor: "#C62828",
    },
    {
      id: "childRecords",
      title: "Child Records",
      count: totalChildren,
      subtext: "Pediatric Health & Immunization",
      icon: <FiSmile />,
      bgColor: "#E8F5E9",
      color: "#2E7D32",
      badge: "Pediatric",
      badgeColor: "#E8F5E9",
      badgeTextColor: "#1B5E20",
    },
    {
      id: "malnourishedChildren",
      title: "Malnourished Children",
      count: malnourishedCount,
      subtext: "SAM / MAM Nutrition Cases",
      icon: <FiActivity />,
      bgColor: "#FFF3E0",
      color: "#EF6C00",
      badge: "Nutrition",
      badgeColor: "#FFF3E0",
      badgeTextColor: "#E65100",
    },
    {
      id: "vaccinationsDue",
      title: "Vaccinations Due",
      count: pendingVaccines,
      subtext: "Pending / Overdue Immunizations",
      icon: <FiClock />,
      bgColor: "#FFF8E1",
      color: "#F57F17",
      badge: "Immunization",
      badgeColor: "#FFF8E1",
      badgeTextColor: "#F57F17",
    },
    {
      id: "vaccinationsCompleted",
      title: "Vaccinations Completed",
      count: completedVaccines,
      subtext: "Administered Vaccines",
      icon: <FiCheckCircle />,
      bgColor: "#E8F5E9",
      color: "#388E3C",
      badge: "Completed",
      badgeColor: "#E8F5E9",
      badgeTextColor: "#2E7D32",
    },
    {
      id: "aiHighRisk",
      title: "AI High Risk Patients",
      count: aiHighRiskCount,
      subtext: "Predicted High Vulnerability",
      icon: <FiShield />,
      bgColor: "#F3E5F5",
      color: "#7B1FA2",
      badge: "AI Prediction",
      badgeColor: "#F3E5F5",
      badgeTextColor: "#6A1B9A",
    },
    {
      id: "telemedicine",
      title: "Home Visits & Follow-up",
      count: totalConsultations,
      subtext: "Logged Doorstep Visits",
      icon: <FiCalendar />,
      bgColor: "#E0F7FA",
      color: "#0097A7",
      badge: "Home Visit",
      badgeColor: "#E0F7FA",
      badgeTextColor: "#00838F",
    },
    {
      id: "todayVisits",
      title: "Today's Visits",
      count: todayVisits,
      subtext: "Registrations & Consults Today",
      icon: <FiCalendar />,
      bgColor: "#E8EAF6",
      color: "#3F51B5",
      badge: "Live Daily",
      badgeColor: "#E8EAF6",
      badgeTextColor: "#283593",
    },
    {
      id: "emergencyCases",
      title: "Emergency Cases",
      count: emergencyCount,
      subtext: "Flagged Emergency Priority",
      icon: <FiZap />,
      bgColor: "#FFEBEE",
      color: "#C62828",
      badge: "Emergency",
      badgeColor: "#FFEBEE",
      badgeTextColor: "#B71C1C",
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
                backgroundColor: card.badgeColor,
                color: card.badgeTextColor,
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
        </div>
      ))}
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginBottom: "28px",
  },
  card: {
    background: "#FFFFFF",
    borderRadius: "14px",
    padding: "18px 20px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
    border: "1px solid #E2E8F0",
    transition: "all 0.2s ease",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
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
    fontSize: "11px",
    fontWeight: "700",
    padding: "3px 8px",
    borderRadius: "6px",
    letterSpacing: "0.2px",
  },
  countRow: {
    display: "flex",
    alignItems: "baseline",
    marginBottom: "4px",
  },
  countNumber: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#0F172A",
    lineHeight: "1",
  },
  cardTitle: {
    fontSize: "13.5px",
    fontWeight: "600",
    color: "#475569",
    marginBottom: "4px",
  },
  subtext: {
    fontSize: "11.5px",
    color: "#64748B",
  },
};

export default StatCards;
