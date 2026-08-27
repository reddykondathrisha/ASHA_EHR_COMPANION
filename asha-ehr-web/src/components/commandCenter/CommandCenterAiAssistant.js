import React from "react";
import Card from "../ui/Card";
import { FiCpu, FiMapPin } from "react-icons/fi";

const CommandCenterAiAssistant = ({ aiSummary = {}, villageStats = [], onRunAiAssessment }) => {
  const hasRecord = aiSummary.hasRecord || Boolean(aiSummary.lastAssessmentTime);
  const riskLevel = aiSummary.riskLevel || "No AI Assessment";
  const riskScore = aiSummary.riskScore || 0;
  const diseasePrediction = aiSummary.diseasePrediction || "Run an AI assessment to view current risk insights.";
  const recommendations = aiSummary.recommendations || [];

  const topVillage = villageStats.length > 0 ? villageStats[0] : null;

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <div style={styles.iconBadge}>
            <FiCpu style={{ fontSize: "20px", color: "#FFFFFF" }} />
          </div>
          <div>
            <h3 style={styles.title}>AI Operational Assistant & Decision Support</h3>
            <p style={styles.sub}>Clinical risk decision-support tool for ASHA worker prioritization (Not a standalone medical diagnosis)</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {onRunAiAssessment && (
            <button
              onClick={onRunAiAssessment}
              style={{
                backgroundColor: "#1976D2",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "6px",
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: "700",
                cursor: "pointer"
              }}
            >
              Run Risk Assessment
            </button>
          )}
          <span style={styles.aiBadge}>DECISION SUPPORT</span>
        </div>
      </div>

      <div style={styles.grid}>
        {/* Daily Summary */}
        <div style={styles.sectionBox}>
          <h4 style={styles.boxTitle}>Latest AI Risk Assessment</h4>
          {hasRecord ? (
            <p style={styles.boxText}>
              Overall Risk Level: <strong>{riskLevel}</strong> (Score: {riskScore}/100).<br />
              Primary Risk Profile: <strong>{diseasePrediction}</strong>.
            </p>
          ) : (
            <p style={styles.boxText}>
              No active AI risk assessment recorded. Click <strong>Run Risk Assessment</strong> to generate clinical decision-support predictions for registered patients.
            </p>
          )}
        </div>

        {/* Immediate Priorities / Recommendations */}
        <div style={styles.sectionBox}>
          <h4 style={styles.boxTitle}>Clinical Decision-Support Recommendations</h4>
          {recommendations.length === 0 ? (
            <p style={{ fontSize: "12px", color: "#78909C", margin: 0 }}>
              Run an AI assessment to view clinical decision-support recommendations.
            </p>
          ) : (
            <ul style={styles.list}>
              {recommendations.map((rec, idx) => (
                <li key={idx}>{idx + 1}. {rec}</li>
              ))}
            </ul>
          )}
        </div>

        {/* High Risk Village Cluster */}
        <div style={styles.sectionBox}>
          <h4 style={styles.boxTitle}>Sub-Center Village Cluster</h4>
          {topVillage ? (
            <>
              <span style={styles.villageHighlight}>
                <FiMapPin style={{ marginRight: "4px" }} /> {topVillage.village} ({topVillage.patients || topVillage.pregnant || 0} Records)
              </span>
              <p style={styles.boxText}>Active cluster monitoring for ANC checkups & vaccination field visits.</p>
            </>
          ) : (
            <p style={{ fontSize: "12px", color: "#78909C", margin: 0 }}>
              No village cluster records available.
            </p>
          )}
        </div>
      </div>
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
    flexWrap: "wrap",
    gap: "12px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBadge: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "#0D47A1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: "15.5px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  sub: {
    fontSize: "11.5px",
    color: "#78909C",
    margin: 0,
  },
  aiBadge: {
    fontSize: "10.5px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "4px 8px",
    borderRadius: "6px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "14px",
  },
  sectionBox: {
    backgroundColor: "#F4F8FC",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
  },
  boxTitle: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 6px 0",
  },
  boxText: {
    fontSize: "12px",
    color: "#455A64",
    margin: 0,
    lineHeight: "1.4",
  },
  list: {
    margin: 0,
    paddingLeft: "0",
    listStyleType: "none",
    fontSize: "12px",
    color: "#37474F",
    lineHeight: "1.5",
    fontWeight: "600",
  },
  villageHighlight: {
    display: "inline-flex",
    alignItems: "center",
    fontSize: "12px",
    fontWeight: "800",
    color: "#C62828",
    backgroundColor: "#FFEBEE",
    padding: "4px 8px",
    borderRadius: "6px",
    marginBottom: "6px",
  },
};

export default CommandCenterAiAssistant;
