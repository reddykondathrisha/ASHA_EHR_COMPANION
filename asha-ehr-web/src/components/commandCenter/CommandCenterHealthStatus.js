import React from "react";
import Card from "../ui/Card";
import { FiCheckCircle, FiActivity, FiAlertTriangle, FiAlertOctagon } from "react-icons/fi";

const CommandCenterHealthStatus = ({ status = {} }) => {
  const healthy = status.healthy || 0;
  const mediumRisk = status.mediumRisk || 0;
  const highRisk = status.highRisk || 0;
  const critical = status.critical || 0;

  const total = healthy + mediumRisk + highRisk + critical;
  const hasData = total > 0;

  const healthyPct = hasData ? Math.round((healthy / total) * 100) : 0;
  const mediumPct = hasData ? Math.round((mediumRisk / total) * 100) : 0;
  const highPct = hasData ? Math.round((highRisk / total) * 100) : 0;
  const criticalPct = hasData ? Math.round((critical / total) * 100) : 0;

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>Live Population Health Status Stratification</h3>
          <p style={styles.sub}>Sub-center village population risk categorization calculated from database</p>
        </div>
        <span style={styles.totalBadge}>
          {hasData ? `${total} Records Analyzed` : "No Data"}
        </span>
      </div>

      {!hasData ? (
        <div style={{ padding: "20px", textAlign: "center", color: "#78909C", backgroundColor: "#F4F8FC", borderRadius: "10px" }}>
          No population risk data available yet. Register patients or run AI risk assessments to view stratification.
        </div>
      ) : (
        <div style={styles.grid}>
          {/* Healthy */}
          <div style={styles.ringCard}>
            <div style={{ ...styles.iconBadge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
              <FiCheckCircle />
            </div>
            <div style={styles.ringContent}>
              <span style={styles.ringLabel}>Healthy Population</span>
              <span style={{ ...styles.ringVal, color: "#2E7D32" }}>{healthyPct}%</span>
              <div style={styles.track}>
                <div style={{ ...styles.fill, width: `${healthyPct}%`, backgroundColor: "#4CAF50" }} />
              </div>
              <span style={styles.countText}>{healthy} patient records</span>
            </div>
          </div>

          {/* Medium Risk */}
          <div style={styles.ringCard}>
            <div style={{ ...styles.iconBadge, backgroundColor: "#FFF3E0", color: "#E65100" }}>
              <FiActivity />
            </div>
            <div style={styles.ringContent}>
              <span style={styles.ringLabel}>Medium Risk</span>
              <span style={{ ...styles.ringVal, color: "#E65100" }}>{mediumPct}%</span>
              <div style={styles.track}>
                <div style={{ ...styles.fill, width: `${mediumPct}%`, backgroundColor: "#FF9800" }} />
              </div>
              <span style={styles.countText}>{mediumRisk} PHC watch records</span>
            </div>
          </div>

          {/* High Risk */}
          <div style={styles.ringCard}>
            <div style={{ ...styles.iconBadge, backgroundColor: "#FFEBEE", color: "#C62828" }}>
              <FiAlertTriangle />
            </div>
            <div style={styles.ringContent}>
              <span style={styles.ringLabel}>High Risk</span>
              <span style={{ ...styles.ringVal, color: "#C62828" }}>{highPct}%</span>
              <div style={styles.track}>
                <div style={{ ...styles.fill, width: `${highPct}%`, backgroundColor: "#F44336" }} />
              </div>
              <span style={styles.countText}>{highRisk} urgent referral cases</span>
            </div>
          </div>

          {/* Critical Cases */}
          <div style={styles.ringCard}>
            <div style={{ ...styles.iconBadge, backgroundColor: "#FFCDD2", color: "#B71C1C" }}>
              <FiAlertOctagon />
            </div>
            <div style={styles.ringContent}>
              <span style={styles.ringLabel}>Critical Emergency</span>
              <span style={{ ...styles.ringVal, color: "#B71C1C" }}>{criticalPct}%</span>
              <div style={styles.track}>
                <div style={{ ...styles.fill, width: `${criticalPct}%`, backgroundColor: "#B71C1C" }} />
              </div>
              <span style={styles.countText}>{critical} immediate action cases</span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

const styles = {
  card: {
    padding: "20px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "1px solid #ECEFF1",
  },
  title: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  sub: {
    fontSize: "11.5px",
    color: "#78909C",
    margin: 0,
  },
  totalBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "4px 10px",
    borderRadius: "10px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "14px",
  },
  ringCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "#F4F8FC",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #ECEFF1",
  },
  iconBadge: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    flexShrink: 0,
  },
  ringContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  ringLabel: {
    fontSize: "11.5px",
    fontWeight: "700",
    color: "#546E7A",
  },
  ringVal: {
    fontSize: "20px",
    fontWeight: "800",
    margin: "1px 0",
  },
  track: {
    height: "5px",
    backgroundColor: "#ECEFF1",
    borderRadius: "3px",
    overflow: "hidden",
    marginTop: "2px",
    marginBottom: "4px",
  },
  fill: {
    height: "100%",
    borderRadius: "3px",
  },
  countText: {
    fontSize: "10.5px",
    color: "#90A4AE",
    fontWeight: "600",
  },
};

export default CommandCenterHealthStatus;
