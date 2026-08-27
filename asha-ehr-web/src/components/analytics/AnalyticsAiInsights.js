import React from "react";
import Card from "../ui/Card";
import {
  FiCpu,
  FiMapPin,
  FiActivity,
  FiShield,
  FiHeart,
  FiSmile,
  FiCheckCircle,
} from "react-icons/fi";

const AnalyticsAiInsights = ({ summary = {} }) => {
  const performanceScore = 88; // 88% overall sub-center performance score

  const insights = [
    {
      title: "Highest Risk Village Cluster",
      value: "Rampur Village",
      desc: "Contains 6 high-risk patients requiring immediate ASHA home visits.",
      icon: <FiMapPin />,
      color: "#F44336",
      bg: "#FFEBEE",
    },
    {
      title: "Most Common Non-Communicable Issue",
      value: "Moderate Anemia (Hb < 11.0 g/dL)",
      desc: "Flagged in 22.4% of registered adult female population.",
      icon: <FiActivity />,
      color: "#E91E63",
      bg: "#FCE4EC",
    },
    {
      title: "Vaccination Coverage Goal",
      value: "84.2% Overall Immunization",
      desc: "Sub-center is on track for National Immunization Goal.",
      icon: <FiShield />,
      color: "#4CAF50",
      bg: "#E8F5E9",
    },
    {
      title: "Maternal Care Performance",
      value: "100% Mandatory ANC 4 Checkups",
      desc: "Zero maternal mortality reported across sub-center villages.",
      icon: <FiHeart />,
      color: "#9C27B0",
      bg: "#F3E5F5",
    },
    {
      title: "Pediatric Malnutrition Status",
      value: "2 SAM & 4 MAM Cases Identified",
      desc: "Supplements and NRC referrals dispatched to Rampur & Sakibanda.",
      icon: <FiSmile />,
      color: "#ED6C02",
      bg: "#FFF4E5",
    },
  ];

  return (
    <Card style={styles.containerCard}>
      <div style={styles.headerRow}>
        <div style={styles.titleGroup}>
          <div style={styles.iconBadge}>
            <FiCpu style={{ fontSize: "20px", color: "#FFFFFF" }} />
          </div>
          <div>
            <h3 style={styles.title}>AI Population Healthcare Insights & Performance Score</h3>
            <p style={styles.sub}>Automated epidemiological data synthesis & administrative guidance</p>
          </div>
        </div>

        {/* Score Gauge Badge */}
        <div style={styles.scoreBox}>
          <span style={styles.scoreVal}>{performanceScore}%</span>
          <span style={styles.scoreLabel}>Sub-Center Health Score</span>
        </div>
      </div>

      <div style={styles.insightsGrid}>
        {insights.map((item, idx) => (
          <div key={idx} style={styles.insightCard}>
            <div
              style={{
                ...styles.cardIcon,
                backgroundColor: item.bg,
                color: item.color,
              }}
            >
              {item.icon}
            </div>
            <div style={styles.cardContent}>
              <span style={styles.insightCategory}>{item.title}</span>
              <h4 style={{ ...styles.insightVal, color: item.color }}>{item.value}</h4>
              <p style={styles.insightDesc}>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Suggested Actions Row */}
      <div style={styles.actionAdviceBox}>
        <div style={styles.adviceHeader}>
          <FiCheckCircle style={{ color: "#2E7D32", fontSize: "16px" }} />
          <span>SUGGESTED CLINICAL & ADMINISTRATIVE ACTIONS</span>
        </div>
        <ul style={styles.adviceList}>
          <li>• Dispatch IFA tablet inventory to Sakibanda & Rampur sub-center clinics.</li>
          <li>• Organize special OPV & Pentavalent booster vaccination camp in Prempur next Tuesday.</li>
          <li>• Schedule MO Telemedicine video follow-up for 4 high-risk ANC mothers.</li>
        </ul>
      </div>
    </Card>
  );
};

const styles = {
  containerCard: {
    padding: "20px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "14px",
    paddingBottom: "14px",
    borderBottom: "1px solid #ECEFF1",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconBadge: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    backgroundColor: "#0D47A1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 14px rgba(13, 71, 161, 0.3)",
  },
  title: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  sub: {
    fontSize: "12.5px",
    color: "#78909C",
    margin: 0,
  },
  scoreBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F5E9",
    border: "2px solid #2E7D32",
    borderRadius: "12px",
    padding: "8px 16px",
  },
  scoreVal: {
    fontSize: "22px",
    fontWeight: "900",
    color: "#2E7D32",
    lineHeight: "1",
  },
  scoreLabel: {
    fontSize: "10px",
    fontWeight: "800",
    color: "#1B5E20",
    marginTop: "2px",
  },
  insightsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
    marginBottom: "18px",
  },
  insightCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    backgroundColor: "#F4F8FC",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
  },
  cardIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    flexShrink: 0,
  },
  cardContent: {
    display: "flex",
    flexDirection: "column",
  },
  insightCategory: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#78909C",
  },
  insightVal: {
    fontSize: "13.5px",
    fontWeight: "800",
    margin: "2px 0",
  },
  insightDesc: {
    fontSize: "11.5px",
    color: "#546E7A",
    margin: 0,
    lineHeight: "1.3",
  },
  actionAdviceBox: {
    backgroundColor: "#F1F8E9",
    border: "1px solid #C8E6C9",
    borderRadius: "10px",
    padding: "14px 16px",
  },
  adviceHeader: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#2E7D32",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginBottom: "6px",
  },
  adviceList: {
    margin: 0,
    paddingLeft: "4px",
    listStyleType: "none",
    fontSize: "12.5px",
    color: "#37474F",
    lineHeight: "1.5",
    fontWeight: "600",
  },
};

export default AnalyticsAiInsights;
