import React from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import {
  FiAlertOctagon,
  FiHeart,
  FiUserCheck,
  FiCheckCircle,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const CommandCenterEmergencyPanel = ({ alerts = [] }) => {
  const navigate = useNavigate();

  const getPriorityColor = (priority) => {
    switch (String(priority || "").toLowerCase()) {
      case "critical":
        return "#EF4444";
      case "high":
        return "#F59E0B";
      case "medium":
        return "#EAB308";
      case "normal":
      default:
        return "#3B82F6";
    }
  };

  const emergencyItems = alerts.map((a) => ({
    id: a.id || a._id,
    patientId: a.patientId,
    type: a.alertType || "Critical Healthcare Alert",
    patientName: a.patientName || "Patient",
    village: a.village || "Sub-Center Node",
    detail: a.recommendedAction || "Immediate clinical intervention recommended.",
    prio: (a.priority || "HIGH").toUpperCase(),
    color: getPriorityColor(a.priority),
    icon: <FiHeart />,
  }));

  const handleAlertAction = (item) => {
    const typeLower = (item.type || "").toLowerCase();
    if (typeLower.includes("vaccin")) {
      navigate("/vaccination");
    } else if (typeLower.includes("visit") || typeLower.includes("follow")) {
      navigate("/home-visits");
    } else if (item.patientId) {
      navigate(`/patient-details?id=${item.patientId}`);
    } else {
      navigate("/patients");
    }
  };

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <div style={styles.iconBadge}>
            <FiAlertOctagon style={{ fontSize: "22px", color: "#FFFFFF" }} />
          </div>
          <div>
            <h3 style={styles.title}>Emergency Monitoring & Critical Triage</h3>
            <p style={styles.sub}>High-risk maternal, pediatric, and AI alerts requiring immediate referral</p>
          </div>
        </div>
        <span style={styles.emergencyCountBadge}>
          {emergencyItems.length} ACTIVE ALERTS
        </span>
      </div>

      <div style={styles.list}>
        {emergencyItems.length === 0 ? (
          <div style={styles.emptyState}>
            <FiCheckCircle style={{ fontSize: "24px", color: "#2E7D32", marginBottom: "6px" }} />
            <div style={{ fontWeight: "700", color: "#2E7D32" }}>No active critical alerts requiring emergency triage.</div>
            <div style={{ fontSize: "12px", color: "#78909C" }}>All high-risk maternal, pediatric, and AI cases are stable.</div>
          </div>
        ) : (
          emergencyItems.map((item, idx) => (
            <div key={idx} style={styles.itemCard}>
              <div style={styles.itemHeader}>
                <div style={styles.itemTitleRow}>
                  <span style={styles.typeIcon}>{item.icon}</span>
                  <span style={styles.typeName}>{item.type}</span>
                </div>
                <span style={styles.flashingBadge}>{item.prio}</span>
              </div>

              <div style={styles.patientName}>{item.patientName} {item.patientId ? `(ID: ${item.patientId})` : ""} • Village: {item.village}</div>
              <p style={styles.detailText}>{item.detail}</p>

              <div style={styles.actionRow}>
                <span style={styles.actionAdvice}>Recommended: Refer to PHC / Doorstep Visit</span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<FiUserCheck />}
                    onClick={() => handleAlertAction(item)}
                    style={{ padding: "4px 10px", fontSize: "11.5px" }}
                  >
                    Open Patient EHR
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};

const styles = {
  card: {
    padding: "20px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
    border: "1.5px solid #FFCDD2",
    boxShadow: "0 6px 20px rgba(244, 67, 54, 0.08)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "1px solid #FFEBEE",
    flexWrap: "wrap",
    gap: "12px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBadge: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    backgroundColor: "#F44336",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(244, 67, 54, 0.3)",
  },
  title: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#C62828",
    margin: "0 0 2px 0",
  },
  sub: {
    fontSize: "12px",
    color: "#78909C",
    margin: 0,
  },
  emergencyCountBadge: {
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "10px",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  itemCard: {
    backgroundColor: "#FFF8F8",
    padding: "14px 16px",
    borderRadius: "10px",
    border: "1px solid #FFCDD2",
  },
  itemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  itemTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  typeIcon: {
    color: "#C62828",
    fontSize: "16px",
  },
  typeName: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#C62828",
  },
  flashingBadge: {
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
    fontSize: "10px",
    fontWeight: "800",
    padding: "2px 8px",
    borderRadius: "6px",
    letterSpacing: "0.5px",
  },
  patientName: {
    fontSize: "13.5px",
    fontWeight: "800",
    color: "#0D47A1",
    marginBottom: "2px",
  },
  detailText: {
    fontSize: "12px",
    color: "#455A64",
    margin: "0 0 8px 0",
    fontWeight: "600",
  },
  actionRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "8px",
    borderTop: "1px dashed #FFCDD2",
  },
  actionAdvice: {
    fontSize: "11.5px",
    fontWeight: "700",
    color: "#C62828",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    backgroundColor: "#F1F8E9",
    borderRadius: "10px",
    border: "1px solid #C8E6C9",
    textAlign: "center",
  },
};

export default CommandCenterEmergencyPanel;
