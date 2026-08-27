import React from "react";
import Button from "../ui/Button";
import { FiPlus, FiFileText, FiDownload, FiRefreshCw, FiShield } from "react-icons/fi";

const VaccinationHeader = ({
  workerId,
  onOpenAddModal,
  onExportPDF,
  onExportExcel,
  onRefresh,
  isRefreshing,
}) => {
  return (
    <div style={styles.headerContainer} className="no-print responsive-header">
      <div style={styles.titleGroup}>
        <div style={styles.iconBadge}>
          <FiShield style={{ fontSize: "24px", color: "#FFFFFF" }} />
        </div>
        <div>
          <div style={styles.badgeRow}>
            <span style={styles.nhmBadge}>NHM UIP PROGRAM</span>
            <span style={styles.workerBadge}>Worker ID: {workerId}</span>
          </div>
          <h1 style={styles.title}>Immunization Management</h1>
          <p style={styles.subtitle}>
            Track pediatric vaccination schedules, due dates, completed doses, and UIP immunization timelines.
          </p>
        </div>
      </div>

      <div style={styles.actionGroup} className="mobile-stack">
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
          variant="outline"
          size="md"
          icon={<FiFileText />}
          onClick={onExportPDF}
          style={{ borderColor: "#1976D2", color: "#1976D2" }}
        >
          PDF Report
        </Button>

        <Button
          variant="outline"
          size="md"
          icon={<FiDownload />}
          onClick={onExportExcel}
          style={{ borderColor: "#4CAF50", color: "#4CAF50" }}
        >
          Excel Export
        </Button>

        <Button
          variant="primary"
          size="md"
          icon={<FiPlus />}
          onClick={onOpenAddModal}
        >
          Record Vaccination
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
  },
  nhmBadge: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "2px 8px",
    borderRadius: "6px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  workerBadge: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#546E7A",
    backgroundColor: "#ECEFF1",
    padding: "2px 8px",
    borderRadius: "6px",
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
};

export default VaccinationHeader;
