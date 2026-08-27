import React from "react";
import { FiEye, FiEdit3, FiTrash2, FiAlertCircle, FiCheckCircle, FiClock } from "react-icons/fi";

const ChildTable = ({
  childRecords = [],
  childrenRecords = [],
  childrenList = [],
  onView,
  onViewProfile,
  onViewDetails,
  onEdit,
  onEditRecord,
  onEditChild,
  onDelete,
  onDeleteRecord,
  onDeleteChild,
}) => {
  const records = childRecords.length > 0 ? childRecords : childrenRecords.length > 0 ? childrenRecords : childrenList;
  const handleView = onView || onViewProfile || onViewDetails || (() => {});
  const handleEdit = onEdit || onEditRecord || onEditChild || (() => {});
  const handleDelete = onDelete || onDeleteRecord || onDeleteChild || (() => {});
  const getNutritionBadge = (status) => {
    switch (status) {
      case "Severe":
      case "Severely Underweight":
        return {
          bg: "#FFEBEE",
          color: "#C62828",
          border: "#EF9A9A",
          text: "🔴 Severe",
        };
      case "Moderate":
      case "Underweight":
        return {
          bg: "#FFF8E1",
          color: "#E65100",
          border: "#FFE082",
          text: "🟠 Moderate",
        };
      default:
        return {
          bg: "#E8F5E9",
          color: "#1B5E20",
          border: "#A5D6A7",
          text: "🟢 Normal",
        };
    }
  };

  const getVaccineBadge = (status) => {
    if (status === "Completed") {
      return {
        bg: "#E8F5E9",
        color: "#1B5E20",
        icon: <FiCheckCircle style={{ marginRight: 4 }} />,
        text: "Completed",
      };
    }
    return {
      bg: "#FFF3E0",
      color: "#E65100",
      icon: <FiClock style={{ marginRight: 4 }} />,
      text: "Pending / Due",
    };
  };

  if (records.length === 0) {
    return (
      <div style={styles.emptyState}>
        <FiAlertCircle style={{ fontSize: 42, color: "#90A4AE", marginBottom: 12 }} />
        <h3 style={{ margin: "0 0 6px 0", color: "#37474F", fontSize: 18 }}>
          No Child Records Found
        </h3>
        <p style={{ margin: 0, color: "#78909C", fontSize: 14 }}>
          Try clearing filters or add a new child record to get started.
        </p>
      </div>
    );
  }

  return (
    <div style={styles.tableCard}>
      <div style={styles.tableResponsive} className="table-responsive">
        <table style={styles.table}>
          <thead>
            <tr style={styles.headerRow}>
              <th style={styles.th}>Child & Parent Details</th>
              <th style={styles.th}>Age & Gender</th>
              <th style={styles.th}>Village</th>
              <th style={styles.th}>Growth Parameters</th>
              <th style={styles.th}>Nutrition Status</th>
              <th style={styles.th}>Vaccination Status</th>
              <th style={styles.th}>Next Vaccine</th>
              <th style={{ ...styles.th, textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map((child, idx) => {
              const nutBadge = getNutritionBadge(child.nutritionStatus);
              const vacBadge = getVaccineBadge(child.vaccinationStatus);

              return (
                <tr
                  key={child._id || idx}
                  style={{
                    ...styles.tr,
                    backgroundColor: idx % 2 === 0 ? "#FFFFFF" : "#FAFAFA",
                  }}
                >
                  <td style={styles.td}>
                    <div style={styles.childNameGroup}>
                      <span style={styles.childName}>{child.childName}</span>
                      <span style={styles.motherName}>
                        Mother: {child.motherName || child.parentName || "N/A"}
                      </span>
                    </div>
                  </td>

                  <td style={styles.td}>
                    <div style={{ fontWeight: "600", color: "#263238" }}>
                      {child.ageMonths} Months
                    </div>
                    <div style={{ fontSize: "12px", color: "#78909C" }}>
                      {child.gender || "Not Specified"}
                    </div>
                  </td>

                  <td style={styles.td}>
                    <span style={styles.villageTag}>{child.village || "N/A"}</span>
                  </td>

                  <td style={styles.td}>
                    <div style={{ fontSize: "13px", color: "#37474F" }}>
                      <strong>Wt:</strong> {child.currentWeight || child.weight || "-"} kg
                    </div>
                    <div style={{ fontSize: "12px", color: "#78909C" }}>
                      <strong>Ht:</strong> {child.height || "-"} cm | <strong>Birth:</strong>{" "}
                      {child.birthWeight || "-"} kg
                    </div>
                  </td>

                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: nutBadge.bg,
                        color: nutBadge.color,
                        border: `1px solid ${nutBadge.border}`,
                      }}
                    >
                      {nutBadge.text}
                    </span>
                  </td>

                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: vacBadge.bg,
                        color: vacBadge.color,
                      }}
                    >
                      {vacBadge.icon}
                      {vacBadge.text}
                    </span>
                  </td>

                  <td style={styles.td}>
                    <div style={{ fontWeight: "600", fontSize: "13px", color: "#0D47A1" }}>
                      {child.nextVaccine || "BCG / Schedule"}
                    </div>
                    {child.nextVaccineDate && (
                      <div style={{ fontSize: "12px", color: "#D32F2F" }}>
                        📅 {child.nextVaccineDate}
                      </div>
                    )}
                  </td>

                  <td style={{ ...styles.td, textAlign: "center" }}>
                    <div style={styles.actionButtonGroup}>
                      <button
                        style={styles.viewBtn}
                        onClick={() => {
                          if (typeof handleView === "function") handleView(child);
                        }}
                        title="View Full Child Details"
                      >
                        <FiEye style={{ marginRight: 4 }} /> View
                      </button>
                      <button
                        style={styles.editBtn}
                        onClick={() => {
                          if (typeof handleEdit === "function") handleEdit(child);
                        }}
                        title="Edit Child Record"
                      >
                        <FiEdit3 style={{ marginRight: 4 }} /> Edit
                      </button>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => {
                          if (typeof handleDelete === "function") handleDelete(child);
                        }}
                        title="Delete Child Record"
                      >
                        <FiTrash2 style={{ marginRight: 4 }} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const styles = {
  tableCard: {
    background: "#FFFFFF",
    borderRadius: "12px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    overflow: "hidden",
    marginBottom: "24px",
  },
  tableResponsive: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  headerRow: {
    backgroundColor: "#F4F8FC",
    borderBottom: "2px solid #CFD8DC",
  },
  th: {
    padding: "14px 16px",
    fontSize: "13px",
    fontWeight: "700",
    color: "#0D47A1",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    whiteSpace: "nowrap",
  },
  tr: {
    borderBottom: "1px solid #ECEFF1",
    transition: "backgroundColor 0.15s ease",
  },
  td: {
    padding: "14px 16px",
    fontSize: "14px",
    verticalAlign: "middle",
  },
  childNameGroup: {
    display: "flex",
    flexDirection: "column",
  },
  childName: {
    fontWeight: "700",
    color: "#0D47A1",
    fontSize: "15px",
  },
  motherName: {
    fontSize: "13px",
    color: "#546E7A",
    marginTop: "2px",
  },
  villageTag: {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "6px",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "12px",
    fontWeight: "600",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
    whiteSpace: "nowrap",
  },
  actionButtonGroup: {
    display: "inline-flex",
    gap: "6px",
    alignItems: "center",
    justifyContent: "center",
  },
  viewBtn: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  editBtn: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  deleteBtn: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  emptyState: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "48px 24px",
    textAlign: "center",
    border: "1px solid #ECEFF1",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    marginBottom: "24px",
  },
};

export default ChildTable;
