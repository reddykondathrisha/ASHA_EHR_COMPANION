import React from "react";
import { FiEye, FiEdit3, FiTrash2, FiMapPin, FiClock } from "react-icons/fi";

const ChildGrid = ({
  childrenRecords = [],
  onViewProfile,
  onEditRecord,
  onDeleteRecord,
}) => {
  if (childrenRecords.length === 0) return null;

  return (
    <div style={styles.grid}>
      {childrenRecords.map((child, idx) => {
        const isSevere =
          child.nutritionStatus === "Severe" ||
          child.nutritionStatus === "Severely Underweight";
        const isModerate =
          child.nutritionStatus === "Moderate" ||
          child.nutritionStatus === "Underweight";

        const cardBorder = isSevere
          ? "#EF9A9A"
          : isModerate
          ? "#FFE082"
          : "#A5D6A7";

        return (
          <div
            key={child._id || idx}
            style={{
              ...styles.card,
              borderTop: `4px solid ${
                isSevere ? "#D32F2F" : isModerate ? "#ED6C02" : "#2E7D32"
              }`,
            }}
          >
            <div style={styles.cardHeader}>
              <div>
                <h3 style={styles.childName}>{child.childName}</h3>
                <div style={styles.motherName}>
                  Mother: {child.motherName || child.parentName || "N/A"}
                </div>
              </div>
              <span style={styles.avatar}>👶</span>
            </div>

            <div style={styles.badgeRow}>
              <span style={styles.villageBadge}>
                <FiMapPin style={{ marginRight: 3 }} /> {child.village || "N/A"}
              </span>

              <span
                style={{
                  ...styles.statusBadge,
                  backgroundColor: isSevere
                    ? "#FFEBEE"
                    : isModerate
                    ? "#FFF8E1"
                    : "#E8F5E9",
                  color: isSevere
                    ? "#C62828"
                    : isModerate
                    ? "#E65100"
                    : "#1B5E20",
                  border: `1px solid ${cardBorder}`,
                }}
              >
                {child.nutritionStatus || "Normal"}
              </span>
            </div>

            <div style={styles.detailsGrid}>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Age</span>
                <span style={styles.detailValue}>{child.ageMonths} Months</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Gender</span>
                <span style={styles.detailValue}>{child.gender || "N/A"}</span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Weight</span>
                <span style={styles.detailValue}>
                  {child.currentWeight || child.weight || "-"} kg
                </span>
              </div>
              <div style={styles.detailItem}>
                <span style={styles.detailLabel}>Height</span>
                <span style={styles.detailValue}>{child.height || "-"} cm</span>
              </div>
            </div>

            <div style={styles.vaccineBox}>
              <div style={styles.vaccineLabel}>
                <FiClock style={{ marginRight: 4, color: "#1976D2" }} /> Next Vaccine:
              </div>
              <div style={styles.vaccineValue}>
                {child.nextVaccine || "BCG / Schedule"}{" "}
                {child.nextVaccineDate && (
                  <span style={{ color: "#D32F2F", fontSize: "12px" }}>
                    ({child.nextVaccineDate})
                  </span>
                )}
              </div>
            </div>

            <div style={styles.cardFooter}>
              <button
                style={styles.viewBtn}
                onClick={() => onViewProfile(child)}
              >
                <FiEye style={{ marginRight: 4 }} /> Details
              </button>
              <button
                style={styles.editBtn}
                onClick={() => onEditRecord(child)}
              >
                <FiEdit3 style={{ marginRight: 4 }} /> Edit
              </button>
              <button
                style={styles.deleteBtn}
                onClick={() => onDeleteRecord(child)}
              >
                <FiTrash2 />
              </button>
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
    gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
    gap: "18px",
    marginBottom: "24px",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  childName: {
    fontSize: "17px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  motherName: {
    fontSize: "13px",
    color: "#546E7A",
    marginTop: "2px",
  },
  avatar: {
    fontSize: "24px",
    background: "#F4F8FC",
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeRow: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    marginBottom: "14px",
    flexWrap: "wrap",
  },
  villageBadge: {
    padding: "4px 10px",
    borderRadius: "6px",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "12px",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
  },
  statusBadge: {
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    backgroundColor: "#FAFAFA",
    borderRadius: "8px",
    padding: "12px",
    marginBottom: "14px",
  },
  detailItem: {
    display: "flex",
    flexDirection: "column",
  },
  detailLabel: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  detailValue: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#263238",
  },
  vaccineBox: {
    backgroundColor: "#F4F8FC",
    padding: "10px 12px",
    borderRadius: "8px",
    marginBottom: "16px",
    borderLeft: "3px solid #1976D2",
  },
  vaccineLabel: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#0D47A1",
    display: "flex",
    alignItems: "center",
  },
  vaccineValue: {
    fontSize: "13px",
    color: "#37474F",
    marginTop: "2px",
    fontWeight: "600",
  },
  cardFooter: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
  },
  viewBtn: {
    flex: 1,
    padding: "8px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  editBtn: {
    flex: 1,
    padding: "8px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: {
    padding: "8px 12px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default ChildGrid;
