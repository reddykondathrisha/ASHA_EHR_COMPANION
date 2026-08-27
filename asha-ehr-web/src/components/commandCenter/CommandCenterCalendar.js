import React from "react";
import Card from "../ui/Card";
import { FiCalendar, FiMapPin, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const CommandCenterCalendar = ({ events = [] }) => {
  const navigate = useNavigate();

  const handleEventClick = (evt) => {
    const typeLower = (evt.reminderType || evt.title || "").toLowerCase();
    if (typeLower.includes("vaccin")) {
      navigate("/vaccination");
    } else if (evt.patientId) {
      navigate(`/patient-details?id=${evt.patientId}`);
    } else {
      navigate("/home-visits");
    }
  };

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <FiCalendar style={{ fontSize: "18px", color: "#1976D2" }} />
        <h3 style={styles.title}>Operational Follow-up Schedule & Calendar</h3>
      </div>

      <div style={styles.list}>
        {events.length === 0 ? (
          <div style={{ padding: "20px", textAlign: "center", color: "#78909C", fontSize: "13px" }}>
            No upcoming follow-up events scheduled in database.
          </div>
        ) : (
          events.map((evt, idx) => {
            const isDueToday = evt.status === "Due Today";
            const isOverdue = evt.status === "Overdue";
            const statusBg = isOverdue ? "#FFEBEE" : (isDueToday ? "#FFF3E0" : "#E8F5E9");
            const statusColor = isOverdue ? "#C62828" : (isDueToday ? "#E65100" : "#2E7D32");

            return (
              <div
                key={idx}
                style={styles.item}
                onClick={() => handleEventClick(evt)}
                title="Click to view follow-up record"
              >
                <div style={styles.dateBadge}>{evt.date || "Scheduled"}</div>
                <div style={styles.content}>
                  <span style={styles.eventTitle}>{evt.title || evt.reminderType || "Follow-up Visit"}</span>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "2px" }}>
                    <span style={styles.villageText}>
                      <FiMapPin style={{ marginRight: "3px" }} /> Village: {evt.village || "Sub-Center"}
                    </span>
                    {evt.patient && (
                      <span style={{ fontSize: "11px", color: "#37474F", fontWeight: "700", display: "inline-flex", alignItems: "center" }}>
                        <FiUser style={{ marginRight: "2px" }} /> {evt.patient}
                      </span>
                    )}
                  </div>
                </div>
                <span style={{ ...styles.statusTag, backgroundColor: statusBg, color: statusColor }}>
                  {evt.status || "Scheduled"}
                </span>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};

const styles = {
  card: {
    padding: "20px",
    height: "100%",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "1px solid #ECEFF1",
  },
  title: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  item: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    backgroundColor: "#F4F8FC",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #ECEFF1",
    cursor: "pointer",
    transition: "transform 0.15s ease",
  },
  dateBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "4px 8px",
    borderRadius: "6px",
    whiteSpace: "nowrap",
  },
  content: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  eventTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
  },
  villageText: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
  },
  statusTag: {
    fontSize: "10.5px",
    fontWeight: "800",
    padding: "3px 8px",
    borderRadius: "6px",
    whiteSpace: "nowrap",
  },
};

export default CommandCenterCalendar;
