import React from "react";
import { FiCalendar, FiPlus, FiRefreshCw } from "react-icons/fi";

const HomeVisitsHeader = ({ loading, onRefresh, onOpenRecordModal }) => {
  return (
    <div style={styles.bannerContainer} className="responsive-header">
      <div style={styles.bannerContent}>
        <div style={styles.iconBadge}>
          <FiCalendar style={{ fontSize: "28px", color: "#FFFFFF" }} />
        </div>
        <div>
          <div style={styles.tagLine}>ASHA CLINICAL FIELD CARE</div>
          <h1 style={styles.title}>Home Visits & Follow-up</h1>
          <p style={styles.subtitle}>
            Record patient home visits, clinical observations, follow-up care and referral progress.
          </p>
        </div>
      </div>

      <div style={styles.actionButtonGroup} className="mobile-stack">
        <button
          style={{
            ...styles.refreshBtn,
            opacity: loading ? 0.7 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          onClick={onRefresh}
          disabled={loading}
          title="Refresh data"
        >
          <FiRefreshCw
            style={{
              ...styles.refreshIcon,
              transform: loading ? "rotate(360deg)" : "none",
              transition: loading ? "transform 1s linear infinite" : "none",
              animation: loading ? "spin 1s linear infinite" : "none",
            }}
          />
          <span>{loading ? "Refreshing..." : "Refresh"}</span>
        </button>

        <button
          style={styles.primaryRecordBtn}
          onClick={onOpenRecordModal}
        >
          <FiPlus style={{ fontSize: "18px", marginRight: "6px" }} />
          <span>+ Record Home Visit</span>
        </button>
      </div>
    </div>
  );
};

const styles = {
  bannerContainer: {
    background: "linear-gradient(135deg, #0D47A1 0%, #1976D2 50%, #00838F 100%)",
    borderRadius: "16px",
    padding: "24px 28px",
    color: "#FFFFFF",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    boxShadow: "0 10px 25px rgba(25, 118, 210, 0.25)",
    gap: "20px",
    flexWrap: "wrap",
  },
  bannerContent: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    flex: "1 1 300px",
  },
  iconBadge: {
    width: "56px",
    height: "56px",
    borderRadius: "14px",
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    backdropFilter: "blur(10px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    flexShrink: 0,
  },
  tagLine: {
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1.2px",
    color: "#B2EBF2",
    marginBottom: "4px",
    textTransform: "uppercase",
  },
  title: {
    fontSize: "24px",
    fontWeight: "800",
    margin: "0 0 6px 0",
    letterSpacing: "-0.5px",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: "13.5px",
    color: "#E0F7FA",
    margin: 0,
    maxWidth: "600px",
    lineHeight: "1.4",
  },
  actionButtonGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  refreshBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    color: "#FFFFFF",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    borderRadius: "10px",
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  refreshIcon: {
    fontSize: "16px",
  },
  primaryRecordBtn: {
    display: "inline-flex",
    alignItems: "center",
    backgroundColor: "#00E676",
    color: "#003311",
    border: "none",
    borderRadius: "10px",
    padding: "11px 20px",
    fontSize: "14px",
    fontWeight: "800",
    cursor: "pointer",
    boxShadow: "0 4px 14px rgba(0, 230, 118, 0.35)",
    transition: "transform 0.2s ease, boxShadow 0.2s ease",
  },
};

export default HomeVisitsHeader;
