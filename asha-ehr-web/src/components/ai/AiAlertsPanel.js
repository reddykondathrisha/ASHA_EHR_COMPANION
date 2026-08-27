import React from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import {
  FiAlertOctagon,
  FiActivity,
  FiArrowRight,
} from "react-icons/fi";
import { normalizeRiskLevel, getPatientType, getUniqueAssessments } from "../../utils/aiRiskHelpers";

const AiAlertsPanel = ({ predictions = [], onSelectRecord }) => {
  // Extract ONLY unique high-risk records strictly from real MongoDB assessments
  const uniqueRecords = getUniqueAssessments(predictions);
  const criticalCases = uniqueRecords.filter(
    (item) => normalizeRiskLevel(item) === "HIGH"
  );

  if (criticalCases.length === 0) {
    return (
      <Card style={styles.alertCardSuccess}>
        <div style={styles.successRow}>
          <div style={styles.successIcon}>
            <FiActivity style={{ fontSize: "22px", color: "#2E7D32" }} />
          </div>
          <div>
            <h4 style={styles.successTitle}>No Critical Healthcare Risk Alerts</h4>
            <p style={styles.successSub}>
              No critical healthcare risk alerts at this time.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card style={styles.alertCardDanger}>
      <div style={styles.alertHeader}>
        <div style={styles.titleGroup}>
          <div style={styles.alertIcon}>
            <FiAlertOctagon style={{ fontSize: "24px", color: "#FFFFFF" }} />
          </div>
          <div>
            <h3 style={styles.alertTitle}>Critical Healthcare Risk Alerts ({criticalCases.length})</h3>
            <p style={styles.alertSub}>Immediate ASHA worker follow-up & PHC Medical Officer referral required</p>
          </div>
        </div>
        <span style={styles.emergencyBadge}>URGENT ATTENTION</span>
      </div>

      <div style={styles.alertList}>
        {criticalCases.map((item) => {
          const patientName = item.patientName || item.name || "Unknown Patient";
          const patientId = item.patientId || item._id || "N/A";
          const patientType = getPatientType(item);
          const village = item.village || "N/A";
          const riskLevel = "High";
          const possibleCondition = item.possibleCondition || item.assessment?.possibleCondition || "High Clinical Risk";
          const recommendation = item.recommendation || item.assessment?.recommendation || "Immediate PHC Referral";
          const riskScore = item.overallScore ?? item.riskScore ?? item.assessment?.overallScore ?? item.assessment?.riskScore ?? 75;

          return (
            <div key={item._id || item.id || patientId} style={styles.alertItem}>
              <div style={styles.itemMeta}>
                <div style={styles.patientNameRow}>
                  <span style={styles.patientName}>{patientName}</span>
                  <span style={styles.idTag}>{patientId}</span>
                  <span style={styles.patientTypeTag}>{patientType}</span>
                  <span style={styles.villageTag}>{village}</span>
                  <span style={styles.riskLevelBadge}>{riskLevel} Risk</span>
                </div>

                <div style={styles.alertDetailsRow}>
                  <span><strong>Condition:</strong> {possibleCondition}</span> •{" "}
                  <span><strong>Risk Score:</strong> {riskScore}%</span>
                </div>

                <div style={styles.recommendationBox}>
                  <strong>Recommendation:</strong> {recommendation}
                </div>
              </div>

              <Button
                variant="danger"
                size="sm"
                icon={<FiArrowRight />}
                onClick={() => onSelectRecord(item)}
              >
                View AI Report
              </Button>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const styles = {
  alertCardSuccess: {
    padding: "16px 20px",
    backgroundColor: "#F1F8E9",
    border: "1px solid #C8E6C9",
    marginBottom: "24px",
  },
  successRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  successIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    backgroundColor: "#E8F5E9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#2E7D32",
    margin: "0 0 2px 0",
  },
  successSub: {
    fontSize: "12px",
    color: "#546E7A",
    margin: 0,
  },
  alertCardDanger: {
    padding: "20px",
    backgroundColor: "#FFFFFF",
    border: "1.5px solid #FFCDD2",
    marginBottom: "24px",
    boxShadow: "0 6px 20px rgba(244, 67, 54, 0.08)",
  },
  alertHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "1px solid #FFEBEE",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  alertIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    backgroundColor: "#F44336",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(244, 67, 54, 0.3)",
  },
  alertTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#C62828",
    margin: "0 0 2px 0",
  },
  alertSub: {
    fontSize: "12px",
    color: "#78909C",
    margin: 0,
  },
  emergencyBadge: {
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "12px",
    letterSpacing: "0.5px",
  },
  alertList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxHeight: "380px",
    overflowY: "auto",
  },
  alertItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF8F8",
    padding: "12px 16px",
    borderRadius: "10px",
    border: "1px solid #FFEBEE",
    flexWrap: "wrap",
    gap: "10px",
  },
  itemMeta: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  patientNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  patientName: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
  },
  idTag: {
    fontSize: "11px",
    fontWeight: "700",
    fontFamily: "monospace",
    backgroundColor: "#ECEFF1",
    color: "#37474F",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  villageTag: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#546E7A",
    backgroundColor: "#ECEFF1",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  patientTypeTag: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#1565C0",
    backgroundColor: "#E3F2FD",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  riskLevelBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#C62828",
    backgroundColor: "#FFEBEE",
    padding: "2px 8px",
    borderRadius: "12px",
  },
  alertDetailsRow: {
    fontSize: "12px",
    color: "#37474F",
    marginTop: "2px",
  },
  recommendationBox: {
    fontSize: "11.5px",
    color: "#546E7A",
    backgroundColor: "#FFFFFF",
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid #ECEFF1",
    marginTop: "2px",
  },
};

export default AiAlertsPanel;
