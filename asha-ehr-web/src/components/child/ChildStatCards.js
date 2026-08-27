import React from "react";
import {
  FiUsers,
  FiActivity,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiAlertOctagon,
} from "react-icons/fi";

const ChildStatCards = ({ childrenRecords = [] }) => {
  const totalChildren = childrenRecords.length;

  // Newborns: ageMonths <= 1 or age <= 30 days
  const newborns = childrenRecords.filter((c) => {
    const age = Number(c.ageMonths || 0);
    return age <= 1;
  }).length;

  // Fully Vaccinated
  const fullyVaccinated = childrenRecords.filter(
    (c) => c.vaccinationStatus === "Completed"
  ).length;

  // Vaccinations Due / Pending
  const vaccinationsDue = childrenRecords.filter(
    (c) => c.vaccinationStatus === "Pending" || c.vaccinationStatus === "Overdue"
  ).length;

  // Underweight Children (Moderate or Severe)
  const underweight = childrenRecords.filter(
    (c) =>
      c.nutritionStatus === "Moderate" ||
      c.nutritionStatus === "Severe" ||
      c.nutritionStatus === "Underweight" ||
      c.nutritionStatus === "Severely Underweight"
  ).length;

  // High Risk Children (Severe malnutrition OR overdue vaccines)
  const highRisk = childrenRecords.filter(
    (c) =>
      c.nutritionStatus === "Severe" ||
      c.nutritionStatus === "Severely Underweight" ||
      c.isHighRisk === true ||
      (c.vaccinationStatus === "Pending" && Number(c.ageMonths || 0) > 12)
  ).length;

  const cards = [
    {
      title: "Total Children",
      count: totalChildren,
      label: "Registered in system",
      icon: <FiUsers style={{ color: "#1976D2", fontSize: "24px" }} />,
      borderColor: "#1976D2",
      bgLight: "#E3F2FD",
    },
    {
      title: "Newborns (0-1m)",
      count: newborns,
      label: "Special care required",
      icon: <FiActivity style={{ color: "#0288D1", fontSize: "24px" }} />,
      borderColor: "#0288D1",
      bgLight: "#E1F5FE",
    },
    {
      title: "Fully Vaccinated",
      count: fullyVaccinated,
      label: "Up-to-date immunizations",
      icon: <FiCheckCircle style={{ color: "#2E7D32", fontSize: "24px" }} />,
      borderColor: "#2E7D32",
      bgLight: "#E8F5E9",
    },
    {
      title: "Vaccinations Due",
      count: vaccinationsDue,
      label: "Immunization pending",
      icon: <FiClock style={{ color: "#ED6C02", fontSize: "24px" }} />,
      borderColor: "#ED6C02",
      bgLight: "#FFF3E0",
    },
    {
      title: "Underweight Children",
      count: underweight,
      label: "Moderate & Severe cases",
      icon: <FiAlertTriangle style={{ color: "#F57C00", fontSize: "24px" }} />,
      borderColor: "#F57C00",
      bgLight: "#FFF8E1",
    },
    {
      title: "High Risk Children",
      count: highRisk,
      label: "Critical attention needed",
      icon: <FiAlertOctagon style={{ color: "#D32F2F", fontSize: "24px" }} />,
      borderColor: "#D32F2F",
      bgLight: "#FFEBEE",
    },
  ];

  return (
    <div style={styles.gridContainer} className="no-print">
      {cards.map((card, idx) => (
        <div
          key={idx}
          style={{
            ...styles.card,
            borderTop: `4px solid ${card.borderColor}`,
          }}
        >
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>{card.title}</span>
            <div style={{ ...styles.iconWrapper, backgroundColor: card.bgLight }}>
              {card.icon}
            </div>
          </div>
          <div style={styles.cardValue}>{card.count}</div>
          <div style={styles.cardSubtext}>{card.label}</div>
        </div>
      ))}
    </div>
  );
};

const styles = {
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "18px 20px",
    boxShadow: "0 4px 18px rgba(0, 0, 0, 0.04)",
    border: "1px solid #ECEFF1",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    transition: "transform 0.2s ease, boxShadow 0.2s ease",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#546E7A",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  iconWrapper: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardValue: {
    fontSize: "30px",
    fontWeight: "800",
    color: "#0D47A1",
    lineHeight: "1.1",
    marginBottom: "4px",
  },
  cardSubtext: {
    fontSize: "12px",
    color: "#78909C",
    fontWeight: "500",
  },
};

export default ChildStatCards;
