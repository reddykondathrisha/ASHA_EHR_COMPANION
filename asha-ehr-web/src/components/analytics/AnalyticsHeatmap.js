import React from "react";
import Card from "../ui/Card";
import Table from "../ui/Table";
import { FiMapPin, FiActivity, FiSmile } from "react-icons/fi";

const AnalyticsHeatmap = ({ villageStats = [] }) => {
  const defaultVillageStats = [
    { village: "Sakibanda", patients: 35, highRisk: 4, coverage: 92.5, malnutrition: 1, telemed: 12 },
    { village: "Rampur", patients: 28, highRisk: 6, coverage: 84.0, malnutrition: 3, telemed: 8 },
    { village: "Navgaon", patients: 22, highRisk: 2, coverage: 95.0, malnutrition: 0, telemed: 7 },
    { village: "Prempur", patients: 18, highRisk: 5, coverage: 78.5, malnutrition: 2, telemed: 5 },
  ];

  const displayStats = villageStats.length > 0 ? villageStats : defaultVillageStats;

  const getHeatmapColor = (coverage) => {
    if (coverage >= 90) return { bg: "#E8F5E9", color: "#2E7D32", label: "Optimal (Green)" };
    if (coverage >= 80) return { bg: "#FFF3E0", color: "#E65100", label: "Moderate (Yellow)" };
    return { bg: "#FFEBEE", color: "#C62828", label: "Sub-optimal (Red)" };
  };

  return (
    <Card style={styles.heatmapCard}>
      <div style={styles.headerRow}>
        <div style={styles.titleGroup}>
          <div style={styles.iconBadge}>
            <FiMapPin style={{ color: "#FFFFFF", fontSize: "18px" }} />
          </div>
          <div>
            <h3 style={styles.title}>Village Population Health Heatmap & Risk Overview</h3>
            <p style={styles.sub}>Geographic cluster analysis of immunization, ANC risk, and malnutrition</p>
          </div>
        </div>

        <div style={styles.legendGroup}>
          <span style={{ ...styles.legendBadge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
            ≥90% Coverage (Optimal)
          </span>
          <span style={{ ...styles.legendBadge, backgroundColor: "#FFF3E0", color: "#E65100" }}>
            80-89% Coverage (Watch)
          </span>
          <span style={{ ...styles.legendBadge, backgroundColor: "#FFEBEE", color: "#C62828" }}>
            &lt;80% Coverage (High Risk)
          </span>
        </div>
      </div>

      <Table>
        <thead>
          <tr>
            <th>Village Name</th>
            <th>Total Population</th>
            <th>High-Risk Cases</th>
            <th>Immunization Coverage</th>
            <th>Child Malnutrition Cases</th>
            <th>Tele-Consultation Calls</th>
            <th>Risk Indicator Status</th>
          </tr>
        </thead>
        <tbody>
          {displayStats.map((item, i) => {
            const heatmap = getHeatmapColor(item.coverage);
            return (
              <tr key={i}>
                <td>
                  <span style={styles.villageName}>
                    <FiMapPin style={{ marginRight: "4px", color: "#1976D2" }} /> {item.village}
                  </span>
                </td>
                <td>
                  <strong>{item.patients}</strong> Patients
                </td>
                <td>
                  <span
                    style={{
                      ...styles.badge,
                      backgroundColor: item.highRisk > 3 ? "#FFEBEE" : "#E8F5E9",
                      color: item.highRisk > 3 ? "#C62828" : "#2E7D32",
                    }}
                  >
                    <FiActivity style={{ marginRight: "4px" }} /> {item.highRisk} High Risk
                  </span>
                </td>
                <td>
                  <div style={styles.progressRow}>
                    <span style={styles.percentText}>{item.coverage}%</span>
                    <div style={styles.track}>
                      <div
                        style={{
                          ...styles.fill,
                          width: `${item.coverage}%`,
                          backgroundColor: heatmap.color,
                        }}
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <span style={styles.malnutrBadge}>
                    <FiSmile style={{ marginRight: "3px" }} /> {item.malnutrition || 0} SAM/MAM
                  </span>
                </td>
                <td>
                  <strong>{item.telemed || 6}</strong> Calls
                </td>
                <td>
                  <span
                    style={{
                      ...styles.badge,
                      backgroundColor: heatmap.bg,
                      color: heatmap.color,
                      fontWeight: "800",
                    }}
                  >
                    {heatmap.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Card>
  );
};

const styles = {
  heatmapCard: {
    padding: "20px",
    marginBottom: "24px",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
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
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  sub: {
    fontSize: "12px",
    color: "#78909C",
    margin: 0,
  },
  legendGroup: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  legendBadge: {
    fontSize: "11px",
    fontWeight: "700",
    padding: "4px 8px",
    borderRadius: "6px",
  },
  villageName: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
    display: "inline-flex",
    alignItems: "center",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  progressRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    width: "120px",
  },
  percentText: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#37474F",
  },
  track: {
    flex: 1,
    height: "6px",
    backgroundColor: "#ECEFF1",
    borderRadius: "3px",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: "3px",
  },
  malnutrBadge: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#ED6C02",
    backgroundColor: "#FFF4E5",
    padding: "3px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default AnalyticsHeatmap;
