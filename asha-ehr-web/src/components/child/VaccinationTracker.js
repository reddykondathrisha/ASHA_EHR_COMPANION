import React, { useState } from "react";
import { FiCheckCircle, FiClock, FiAlertCircle, FiShield, FiCalendar } from "react-icons/fi";

const DEFAULT_VACCINE_LIST = [
  { id: "bcg", name: "BCG", period: "At Birth", desc: "Tuberculosis protection", defaultStatus: "Completed" },
  { id: "opv0", name: "OPV 0", period: "At Birth", desc: "Oral Polio Vaccine", defaultStatus: "Completed" },
  { id: "hepb", name: "Hepatitis B Birth Dose", period: "At Birth", desc: "Hep-B infection prevention", defaultStatus: "Completed" },
  { id: "penta1", name: "Pentavalent 1", period: "6 Weeks", desc: "DPT + HepB + Hib", defaultStatus: "Completed" },
  { id: "opv1", name: "OPV 1", period: "6 Weeks", desc: "Polio Dose 1", defaultStatus: "Completed" },
  { id: "rota1", name: "Rotavirus 1", period: "6 Weeks", desc: "Diarrhea protection", defaultStatus: "Completed" },
  { id: "pcv1", name: "PCV 1", period: "6 Weeks", desc: "Pneumococcal vaccine", defaultStatus: "Completed" },
  { id: "penta2", name: "Pentavalent 2", period: "10 Weeks", desc: "DPT + HepB + Hib", defaultStatus: "Due" },
  { id: "opv2", name: "OPV 2", period: "10 Weeks", desc: "Polio Dose 2", defaultStatus: "Due" },
  { id: "penta3", name: "Pentavalent 3", period: "14 Weeks", desc: "DPT + HepB + Hib", defaultStatus: "Due" },
  { id: "mr1", name: "MR 1st Dose", period: "9 Months", desc: "Measles & Rubella 1", defaultStatus: "Due" },
  { id: "vita1", name: "Vitamin A Dose 1", period: "9 Months", desc: "Immunity & Vision", defaultStatus: "Due" },
  { id: "pcv_booster", name: "PCV Booster", period: "9 Months", desc: "Pneumococcal Booster", defaultStatus: "Due" },
  { id: "mr2", name: "MR 2nd Dose", period: "16-24 Months", desc: "Measles & Rubella 2", defaultStatus: "Due" },
  { id: "dpt_booster1", name: "DPT Booster 1", period: "16-24 Months", desc: "Diphtheria, Pertussis, Tetanus", defaultStatus: "Due" },
  { id: "vita2", name: "Vitamin A Doses 2-9", period: "Bi-annual (to 5 yrs)", desc: "Vitamin A supplementation", defaultStatus: "Due" },
  { id: "dpt_booster2", name: "DPT Booster 2", period: "5 Years", desc: "Diphtheria & Tetanus Booster", defaultStatus: "Due" },
];

const VaccinationTracker = ({ child, onUpdateVaccine }) => {
  const ageMonths = Number(child?.ageMonths || 0);
  
  // Custom or default vaccine state
  const initialVaccines = child?.vaccines || DEFAULT_VACCINE_LIST.map((v) => {
    // Determine status automatically based on age if not specified
    let status = v.defaultStatus;
    if (ageMonths > 12 && v.period.includes("Weeks")) status = "Completed";
    return { ...v, status, dateGiven: status === "Completed" ? "Recorded" : "" };
  });

  const [vaccineState, setVaccineState] = useState(initialVaccines);

  const handleStatusToggle = (index, newStatus) => {
    const updated = [...vaccineState];
    updated[index] = {
      ...updated[index],
      status: newStatus,
      dateGiven: newStatus === "Completed" ? new Date().toISOString().split("T")[0] : "",
    };
    setVaccineState(updated);
    if (onUpdateVaccine) {
      onUpdateVaccine(updated);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Completed":
        return {
          bg: "#E8F5E9",
          color: "#2E7D32",
          icon: <FiCheckCircle style={{ marginRight: 4 }} />,
          label: "✔ Completed",
        };
      case "Missed":
      case "Overdue":
        return {
          bg: "#FFEBEE",
          color: "#C62828",
          icon: <FiAlertCircle style={{ marginRight: 4 }} />,
          label: "❌ Missed",
        };
      default:
        return {
          bg: "#FFF3E0",
          color: "#ED6C02",
          icon: <FiClock style={{ marginRight: 4 }} />,
          label: "⏳ Due",
        };
    }
  };

  const completedCount = vaccineState.filter((v) => v.status === "Completed").length;
  const progressPercent = Math.round((completedCount / vaccineState.length) * 100);

  return (
    <div style={styles.container}>
      <div style={styles.headerBox}>
        <div>
          <h4 style={styles.title}>
            <FiShield style={{ color: "#1976D2", marginRight: 8 }} />
            Pediatric Universal Immunization Tracker
          </h4>
          <p style={styles.subtitle}>
            Completed {completedCount} of {vaccineState.length} required immunizations ({progressPercent}%)
          </p>
        </div>
        
        <div style={styles.progressContainer}>
          <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${progressPercent}%` }} />
          </div>
          <span style={styles.progressLabel}>{progressPercent}%</span>
        </div>
      </div>

      {child?.nextVaccineDate && (
        <div style={styles.nextDueAlert}>
          <FiCalendar style={{ marginRight: 8, fontSize: 18, color: "#0D47A1" }} />
          <span>
            <strong>Next Scheduled Vaccine:</strong> {child.nextVaccine || "Pending Dose"} on{" "}
            <strong>{child.nextVaccineDate}</strong>
          </span>
        </div>
      )}

      <div style={styles.grid}>
        {vaccineState.map((vac, idx) => {
          const badge = getStatusBadge(vac.status);

          return (
            <div key={idx} style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h5 style={styles.vacName}>{vac.name}</h5>
                  <span style={styles.periodTag}>{vac.period}</span>
                </div>
                <span
                  style={{
                    ...styles.badge,
                    backgroundColor: badge.bg,
                    color: badge.color,
                  }}
                >
                  {badge.icon} {badge.label}
                </span>
              </div>

              <p style={styles.vacDesc}>{vac.desc}</p>

              <div style={styles.cardFooter}>
                <span style={styles.dateLabel}>
                  {vac.dateGiven ? `Given: ${vac.dateGiven}` : "Click to update:"}
                </span>
                
                <div style={styles.btnGroup}>
                  <button
                    style={{
                      ...styles.actionBtn,
                      backgroundColor: vac.status === "Completed" ? "#2E7D32" : "#F4F8FC",
                      color: vac.status === "Completed" ? "#FFFFFF" : "#2E7D32",
                      border: "1px solid #A5D6A7",
                    }}
                    onClick={() => handleStatusToggle(idx, "Completed")}
                    title="Mark Completed"
                  >
                    ✔ Given
                  </button>

                  <button
                    style={{
                      ...styles.actionBtn,
                      backgroundColor: vac.status === "Due" ? "#ED6C02" : "#F4F8FC",
                      color: vac.status === "Due" ? "#FFFFFF" : "#ED6C02",
                      border: "1px solid #FFE082",
                    }}
                    onClick={() => handleStatusToggle(idx, "Due")}
                    title="Mark Due"
                  >
                    ⏳ Due
                  </button>

                  <button
                    style={{
                      ...styles.actionBtn,
                      backgroundColor: vac.status === "Missed" ? "#D32F2F" : "#F4F8FC",
                      color: vac.status === "Missed" ? "#FFFFFF" : "#D32F2F",
                      border: "1px solid #EF9A9A",
                    }}
                    onClick={() => handleStatusToggle(idx, "Missed")}
                    title="Mark Missed"
                  >
                    ❌ Missed
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: "4px 0",
  },
  headerBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "12px",
    backgroundColor: "#F4F8FC",
    padding: "16px",
    borderRadius: "12px",
    border: "1px solid #E3F2FD",
  },
  title: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "700",
    color: "#0D47A1",
    display: "flex",
    alignItems: "center",
  },
  subtitle: {
    margin: "4px 0 0 0",
    fontSize: "13px",
    color: "#546E7A",
  },
  progressContainer: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: "160px",
  },
  progressBar: {
    flex: 1,
    height: "10px",
    backgroundColor: "#CFD8DC",
    borderRadius: "5px",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#1976D2",
    borderRadius: "5px",
    transition: "width 0.3s ease",
  },
  progressLabel: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#1976D2",
  },
  nextDueAlert: {
    backgroundColor: "#E3F2FD",
    color: "#0D47A1",
    padding: "12px 16px",
    borderRadius: "10px",
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
    marginBottom: "16px",
    borderLeft: "4px solid #1976D2",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "14px",
    maxHeight: "440px",
    overflowY: "auto",
    paddingRight: "4px",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    padding: "14px",
    border: "1px solid #ECEFF1",
    boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "8px",
  },
  vacName: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  periodTag: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#1565C0",
    backgroundColor: "#E3F2FD",
    padding: "2px 6px",
    borderRadius: "4px",
    display: "inline-block",
    marginTop: "2px",
  },
  badge: {
    padding: "3px 8px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
  },
  vacDesc: {
    fontSize: "12px",
    color: "#546E7A",
    margin: "0 0 10px 0",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: "8px",
    borderTop: "1px dashed #ECEFF1",
  },
  dateLabel: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "500",
  },
  btnGroup: {
    display: "flex",
    gap: "4px",
  },
  actionBtn: {
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
};

export default VaccinationTracker;
