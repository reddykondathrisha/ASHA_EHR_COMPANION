import React, { useState } from "react";
import { FiClock, FiCalendar, FiAlertCircle, FiCheckCircle, FiChevronRight, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { classifyFollowUpStatus } from "../../utils/dateUtils";

const FollowUpDueSection = ({ homeVisits = [], onRecordVisitForPatient }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Due Today");

  const categorizedVisits = {
    "Due Today": homeVisits.filter((v) => classifyFollowUpStatus(v.nextFollowUpDate, v.followUpStatus) === "Due Today"),
    "Overdue": homeVisits.filter((v) => classifyFollowUpStatus(v.nextFollowUpDate, v.followUpStatus) === "Overdue"),
    "Upcoming": homeVisits.filter((v) => classifyFollowUpStatus(v.nextFollowUpDate, v.followUpStatus) === "Upcoming"),
    "Completed": homeVisits.filter((v) => classifyFollowUpStatus(v.nextFollowUpDate, v.followUpStatus) === "Completed"),
  };

  const currentList = categorizedVisits[activeTab] || [];

  const getStatusBadge = (status, nextDate) => {
    const computedStatus = classifyFollowUpStatus(nextDate, status);
    if (computedStatus === "Completed") {
      return { bg: "#E8F5E9", color: "#2E7D32", label: "Completed" };
    }
    if (computedStatus === "Overdue") {
      return { bg: "#FFEBEE", color: "#C62828", label: "Overdue" };
    }
    if (computedStatus === "Due Today") {
      return { bg: "#FFF3E0", color: "#EF6C00", label: "Due Today" };
    }
    return { bg: "#E0F2FE", color: "#0284C7", label: "Scheduled" };
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerTitleGroup}>
          <FiClock style={{ fontSize: "20px", color: "#1976D2" }} />
          <h2 style={styles.title}>Follow-Up Care Tracker</h2>
        </div>

        <div style={styles.tabGroup}>
          {[
            { name: "Due Today", count: categorizedVisits["Due Today"].length, icon: <FiClock /> },
            { name: "Overdue", count: categorizedVisits["Overdue"].length, icon: <FiAlertCircle /> },
            { name: "Upcoming", count: categorizedVisits["Upcoming"].length, icon: <FiCalendar /> },
            { name: "Completed", count: categorizedVisits["Completed"].length, icon: <FiCheckCircle /> },
          ].map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              style={{
                ...styles.tabBtn,
                backgroundColor: activeTab === tab.name ? "#1976D2" : "#F1F5F9",
                color: activeTab === tab.name ? "#FFFFFF" : "#475569",
              }}
            >
              {tab.icon}
              <span>{tab.name}</span>
              <span
                style={{
                  ...styles.tabBadge,
                  backgroundColor: activeTab === tab.name ? "rgba(255,255,255,0.25)" : "#CBD5E1",
                  color: activeTab === tab.name ? "#FFFFFF" : "#334155",
                }}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {currentList.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>No follow-ups listed under {activeTab}.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={styles.th}>Patient</th>
                <th style={styles.th}>Last Visit</th>
                <th style={styles.th}>Next Follow-up</th>
                <th style={styles.th}>Reason</th>
                <th style={styles.th}>Status</th>
                <th style={styles.thRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {currentList.map((visit) => {
                const badge = getStatusBadge(visit.followUpStatus, visit.nextFollowUpDate);
                return (
                  <tr key={visit._id || visit.visitId} style={styles.tr}>
                    <td style={styles.td}>
                      <button
                        onClick={() => navigate(`/patient-details?id=${visit.patientId}`)}
                        style={styles.patientLink}
                        title="View patient EHR"
                      >
                        <FiUser style={{ marginRight: "6px", color: "#1976D2" }} />
                        <strong>{visit.patientName}</strong>
                        <span style={styles.pIdSpan}>({visit.patientId})</span>
                      </button>
                    </td>
                    <td style={styles.td}>{visit.visitDate || "N/A"}</td>
                    <td style={styles.td}>
                      <strong style={{ color: badge.color }}>{visit.nextFollowUpDate || "Not Scheduled"}</strong>
                    </td>
                    <td style={styles.td}>
                      {visit.reasonForVisit === "Other" && visit.customReason
                        ? visit.customReason
                        : visit.reasonForVisit || "Routine Follow-up"}
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: badge.bg, color: badge.color }}>
                        {badge.label}
                      </span>
                    </td>
                    <td style={styles.tdRight}>
                      <button
                        onClick={() => navigate(`/patient-details?id=${visit.patientId}`)}
                        style={styles.actionBtn}
                      >
                        View Patient EHR <FiChevronRight style={{ marginLeft: "4px" }} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "20px 24px",
    border: "1px solid #E2E8F0",
    marginBottom: "24px",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.03)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "12px",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  title: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0F172A",
    margin: 0,
  },
  tabGroup: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  tabBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    border: "none",
    borderRadius: "8px",
    padding: "7px 14px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  tabBadge: {
    fontSize: "11px",
    fontWeight: "800",
    padding: "1px 6px",
    borderRadius: "10px",
  },
  emptyState: {
    padding: "24px",
    textAlign: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: "10px",
    color: "#64748B",
  },
  emptyText: {
    margin: 0,
    fontSize: "13.5px",
    fontWeight: "500",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13.5px",
  },
  thRow: {
    backgroundColor: "#F8FAFC",
    borderBottom: "2px solid #E2E8F0",
  },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontWeight: "700",
    color: "#475569",
  },
  thRight: {
    padding: "12px 16px",
    textAlign: "right",
    fontWeight: "700",
    color: "#475569",
  },
  tr: {
    borderBottom: "1px solid #F1F5F9",
  },
  td: {
    padding: "12px 16px",
    color: "#334155",
  },
  tdRight: {
    padding: "12px 16px",
    textAlign: "right",
  },
  patientLink: {
    background: "none",
    border: "none",
    color: "#1976D2",
    cursor: "pointer",
    padding: 0,
    fontSize: "14px",
    display: "inline-flex",
    alignItems: "center",
  },
  pIdSpan: {
    color: "#64748B",
    marginLeft: "4px",
    fontSize: "12px",
    fontWeight: "normal",
  },
  badge: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
  },
  actionBtn: {
    display: "inline-flex",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    color: "#1D4ED8",
    border: "1px solid #BFDBFE",
    borderRadius: "6px",
    padding: "5px 12px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
};

export default FollowUpDueSection;
