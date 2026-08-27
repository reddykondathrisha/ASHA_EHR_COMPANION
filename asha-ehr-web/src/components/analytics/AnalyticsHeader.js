import React, { useState } from "react";
import Button from "../ui/Button";
import {
  FiBarChart2,
  FiRefreshCw,
  FiDownload,
  FiMaximize,
  FiClock,
  FiMapPin,
  FiFileText,
} from "react-icons/fi";
import {
  exportAnalyticsPDF,
  exportAnalyticsExcel,
  exportAnalyticsCSV,
} from "../../utils/analyticsExport";

const AnalyticsHeader = ({
  data,
  workerId,
  onRefresh,
  isRefreshing,
  onToggleFullscreen,
}) => {
  const [exportOpen, setExportOpen] = useState(false);
  const village = localStorage.getItem("village") || "Sakibanda Sub-Center";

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
          <FiBarChart2 style={{ fontSize: "26px", color: "#FFFFFF" }} />
        </div>
        <div>
          <div style={styles.metaRow}>
            <span style={styles.nhmBadge}>NATIONAL HEALTH MISSION</span>
            <span style={styles.locationBadge}>
              <FiMapPin style={{ marginRight: "3px" }} /> {village}
            </span>
          </div>
          <h1 style={styles.title}>ASHA EHR Master Analytics Dashboard</h1>
          <p style={styles.subtitle}>
            Real-time population health intelligence, immunization coverage, maternal risk, and AI analytics.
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
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>

        {/* Export Dropdown */}
        <div style={{ position: "relative" }}>
          <Button
            variant="primary"
            size="md"
            icon={<FiDownload />}
            onClick={() => setExportOpen(!exportOpen)}
          >
            Export Analytics
          </Button>

          {exportOpen && (
            <div style={styles.dropdownMenu}>
              <button
                style={styles.dropdownItem}
                onClick={() => {
                  setExportOpen(false);
                  exportAnalyticsPDF(data, workerId);
                }}
              >
                <FiFileText style={{ color: "#E53935" }} /> Export Printable PDF
              </button>
              <button
                style={styles.dropdownItem}
                onClick={() => {
                  setExportOpen(false);
                  exportAnalyticsExcel(data);
                }}
              >
                <FiBarChart2 style={{ color: "#2E7D32" }} /> Export Excel (.xlsx)
              </button>
              <button
                style={styles.dropdownItem}
                onClick={() => {
                  setExportOpen(false);
                  exportAnalyticsCSV(data);
                }}
              >
                <FiDownload style={{ color: "#1565C0" }} /> Export Data CSV
              </button>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          size="md"
          icon={<FiMaximize />}
          onClick={onToggleFullscreen}
          title="Toggle Fullscreen Dashboard"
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
    backgroundColor: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 16px rgba(25, 118, 210, 0.3)",
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
    flexWrap: "wrap",
  },
  nhmBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#1976D2",
    backgroundColor: "#E3F2FD",
    padding: "2px 8px",
    borderRadius: "6px",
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
  dropdownMenu: {
    position: "absolute",
    top: "100%",
    right: 0,
    marginTop: "6px",
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
    border: "1px solid #ECEFF1",
    zIndex: 100,
    minWidth: "200px",
    overflow: "hidden",
  },
  dropdownItem: {
    width: "100%",
    padding: "10px 14px",
    border: "none",
    background: "none",
    textAlign: "left",
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
};

export default AnalyticsHeader;
