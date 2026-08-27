import React from "react";
import Button from "../ui/Button";
import {
  FiActivity,
  FiRefreshCw,
  FiDownload,
  FiMaximize,
  FiClock,
  FiMapPin,
} from "react-icons/fi";


const exportSummaryCSV = (data, workerId) => {
  const summary = data?.summary || data?.stats || {};
  const rows = [
    ["ASHA EHR Command Center Operational Summary Report"],
    ["Generated Date", new Date().toLocaleString("en-IN")],
    ["Worker ID", workerId || "ASH-1001"],
    ["Sub-Center Node", localStorage.getItem("village") || "Sub-Center"],
    [""],
    ["Metric", "Value"],
    ["Total Patients", summary.totalPatients || 0],
    ["Pregnant Women (ANC)", summary.pregnantWomen || summary.totalPregnant || 0],
    ["Children (0-5 Yrs)", summary.childRecords || summary.totalChildren || 0],
    ["Vaccinations Due Today", summary.vaccinationsDueToday || summary.vacDueToday || 0],
    ["Vaccinations Completed", summary.vaccinationsCompleted || 0],
    ["Home Visits Today", summary.todaysVisits || summary.homeVisitsToday || 0],
    ["Total Home Visits Logged", summary.telemedicineConsultations || summary.telemedSessions || 0],
    ["AI High Risk Patients", summary.aiHighRiskPatients || summary.highRiskPatients || 0],
    ["Emergency Cases", summary.emergencyCases || 0],
    ["Follow-ups Due Today", summary.followupsDueToday || summary.followupsDue || 0],
    ["Malnourished Children", summary.malnourishedChildren || 0],
  ];

  const csvContent = "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `ASHA_Command_Center_Summary_${workerId || "HQ"}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const CommandCenterHeader = ({
  data,
  workerId,
  onRefresh,
  isRefreshing,
  onToggleFullscreen,
}) => {
  const village = localStorage.getItem("village") || "Sub-Center Node";

  const dateStr = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div style={styles.headerContainer} className="no-print">
      <div style={styles.titleGroup}>
        <div style={styles.iconBadge}>
          <FiActivity style={{ fontSize: "26px", color: "#FFFFFF" }} />
        </div>
        <div>
          <div style={styles.metaRow}>
            <span style={styles.headquartersBadge}>OPERATIONAL HEADQUARTERS</span>
            <span style={styles.locationBadge}>
              <FiMapPin style={{ marginRight: "3px" }} /> {village}
            </span>
          </div>
          <h1 style={styles.title}>🏥 ASHA Command Center</h1>
          <p style={styles.subtitle}>
            Live Operational Control Hub • Real-time patient monitoring, emergency triage, & task execution.
          </p>
        </div>
      </div>

      <div style={styles.actionGroup}>
        <span style={styles.dateTag}>
          <FiClock style={{ marginRight: "4px", color: "#1976D2" }} /> {dateStr}
        </span>

        <Button
          variant="outline"
          size="md"
          icon={<FiRefreshCw className={isRefreshing ? "spin-icon" : ""} />}
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          {isRefreshing ? "Refreshing..." : "Refresh HQ"}
        </Button>

        <Button
          variant="primary"
          size="md"
          icon={<FiDownload />}
          onClick={() => exportSummaryCSV(data, workerId)}
          title="Export Real CSV Summary Report"
        >
          Export Summary
        </Button>

        <Button
          variant="outline"
          size="md"
          icon={<FiMaximize />}
          onClick={onToggleFullscreen}
          title="Toggle Fullscreen Command Center"
        />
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
    backgroundColor: "#0D47A1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 16px rgba(13, 71, 161, 0.3)",
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
    flexWrap: "wrap",
  },
  headquartersBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#0D47A1",
    backgroundColor: "#E1F5FE",
    padding: "2px 8px",
    borderRadius: "6px",
    letterSpacing: "0.5px",
  },
  locationBadge: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#2E7D32",
    backgroundColor: "#E8F5E9",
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
    flexWrap: "wrap",
  },
  dateTag: {
    fontSize: "12.5px",
    fontWeight: "700",
    color: "#37474F",
    backgroundColor: "#F4F8FC",
    padding: "8px 12px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default CommandCenterHeader;
