import React from "react";
import { FiAlertTriangle, FiAlertCircle, FiX, FiBell } from "react-icons/fi";

const NotificationCard = ({
  alerts = [],
  highRiskMothers = [],
  vaccinesDue = [],
  todaysFollowups = [],
  missedVisits = [],
  onCloseDrawer,
}) => {

  const activeAlerts = alerts.length ? alerts : [
    ...(highRiskMothers.length ? [{
      id: "hrm",
      type: "High Risk Pregnancy",
      title: `${highRiskMothers.length} High Risk Pregnancies`,
      description: "Pregnant women identified with high risk markers requiring Medical Officer consultation.",
      severity: "high"
    }] : []),
    ...(vaccinesDue.length ? [{
      id: "vax",
      type: "Vaccination Due",
      title: `${vaccinesDue.length} Vaccinations Due`,
      description: "Pediatric & maternal immunization doses due in your sub-center area.",
      severity: "medium"
    }] : []),
    ...(todaysFollowups.length ? [{
      id: "fol",
      type: "Today's Visit",
      title: `${todaysFollowups.length} Scheduled Visits`,
      description: "Home checkups, ANC visits, and consultations scheduled for today.",
      severity: "low"
    }] : []),
  ];

  const totalAlerts = activeAlerts.length;

  return (
    <div style={styles.card} className="no-print glass-card animate-fade-in">
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <div style={styles.alertIconBadge}>
            <FiBell className="bell-shake-icon" style={{ fontSize: 20, color: "#FFFFFF" }} />
          </div>
          <div>
            <h3 style={styles.title}>Live Critical Notifications & Field Alerts</h3>
            <p style={styles.subtitle}>
              Priority action items requiring ASHA worker attention ({totalAlerts} active)
            </p>
          </div>
        </div>

        {onCloseDrawer && (
          <button style={styles.closeBtn} onClick={onCloseDrawer}>
            <FiX />
          </button>
        )}
      </div>

      {totalAlerts === 0 ? (
        <div style={styles.emptyBox}>
          <FiAlertCircle style={{ fontSize: 28, color: "#4CAF50", marginBottom: 8 }} />
          <h4 style={{ margin: "0 0 4px 0", color: "#2E7D32" }}>No Active Alerts</h4>
          <p style={{ margin: 0, fontSize: 13, color: "#546E7A" }}>All sub-center records and health schedules are up to date.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {activeAlerts.map((item, idx) => {
            const isHigh = item.severity === "high" || item.severity === "critical";
            const isMedium = item.severity === "medium";
            const borderColor = isHigh ? "#D32F2F" : isMedium ? "#ED6C02" : "#1976D2";
            const bgColor = isHigh ? "rgba(255, 235, 238, 0.7)" : isMedium ? "rgba(255, 243, 224, 0.7)" : "rgba(227, 242, 253, 0.7)";

            return (
              <div
                key={item.id || idx}
                style={{ ...styles.notifItem, borderLeft: `4px solid ${borderColor}`, backgroundColor: bgColor }}
                className="hover-lift"
              >
                <div style={styles.notifHeader}>
                  <span style={{ color: borderColor, fontWeight: "800", display: "flex", alignItems: "center" }}>
                    <FiAlertTriangle style={{ marginRight: 6 }} /> {item.type || "Health Alert"}
                  </span>
                  <span style={{ ...styles.badge, backgroundColor: borderColor, color: "#FFFFFF" }}>
                    {item.severity?.toUpperCase() || "NOTICE"}
                  </span>
                </div>
                <p style={styles.notifDesc}>
                  <strong>{item.title}</strong> — {item.description}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    marginBottom: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  alertIconBadge: {
    width: "42px",
    height: "42px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #D32F2F 0%, #C62828 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 14px rgba(211, 47, 47, 0.3)",
  },
  title: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  subtitle: {
    fontSize: "12px",
    color: "#546E7A",
    margin: "2px 0 0 0",
  },
  closeBtn: {
    background: "rgba(0,0,0,0.05)",
    border: "none",
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    fontSize: "18px",
    color: "#546E7A",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "16px",
  },
  emptyBox: {
    backgroundColor: "#F1F8E9",
    border: "1px solid #C8E6C9",
    borderRadius: "12px",
    padding: "24px",
    textAlign: "center",
  },
  notifItem: {
    borderRadius: "14px",
    padding: "16px",
    cursor: "pointer",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  notifHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
    fontSize: "14px",
  },
  badge: {
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "14px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  },
  notifDesc: {
    fontSize: "12px",
    color: "#455A64",
    margin: 0,
    lineHeight: "1.45",
    fontWeight: "500",
  },
};

export default NotificationCard;
