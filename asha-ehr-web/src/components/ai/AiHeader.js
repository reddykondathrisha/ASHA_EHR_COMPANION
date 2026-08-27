import React from "react";
import Button from "../ui/Button";
import { FiCpu, FiPlus, FiRefreshCw, FiAlertCircle } from "react-icons/fi";

const AiHeader = ({
  workerId,
  onRunRiskAssessment,
  onOpenCalculator,
  onRefresh,
  isRefreshing,
}) => {
  return (
    <div style={styles.headerContainer} className="no-print">
      <div style={styles.titleGroup}>
        <div style={styles.iconBadge}>
          <FiCpu style={{ fontSize: "26px", color: "#FFFFFF" }} />
        </div>
        <div>
          <div style={styles.badgeRow}>
            <span style={styles.aiBadge}>AI DECISION-SUPPORT</span>
            <span style={styles.disclaimerBadge}>
              <FiAlertCircle style={{ marginRight: "4px" }} /> Non-Diagnostic Risk Assessment Tool
            </span>
          </div>
          <h1 style={styles.title}>AI Health Risk Prediction</h1>
          <p style={styles.subtitle}>
            Multi-parameter clinical risk stratification for early detection of diabetes, hypertension, anemia, and maternal/child risks.
          </p>
        </div>
      </div>

      <div style={styles.actionGroup}>
        <Button
          variant="outline"
          size="md"
          icon={<FiRefreshCw className={isRefreshing ? "spin-icon" : ""} />}
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>

        <Button
          variant="primary"
          size="md"
          icon={<FiPlus />}
          onClick={onOpenCalculator}
        >
          + Run Risk Assessment
        </Button>
      </div>
    </div>
  );
};

const styles = {
  headerContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
    padding: "20px 24px",
    borderRadius: "14px",
    boxShadow: "0 4px 18px rgba(0, 0, 0, 0.04)",
    border: "1px solid #ECEFF1",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconBadge: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 16px rgba(25, 118, 210, 0.3)",
  },
  badgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
    flexWrap: "wrap",
  },
  aiBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "2px 8px",
    borderRadius: "6px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  disclaimerBadge: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#E65100",
    backgroundColor: "#FFF3E0",
    padding: "2px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    fontSize: "22px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  subtitle: {
    fontSize: "13px",
    color: "#78909C",
    margin: 0,
  },
  actionGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
};

export default AiHeader;
