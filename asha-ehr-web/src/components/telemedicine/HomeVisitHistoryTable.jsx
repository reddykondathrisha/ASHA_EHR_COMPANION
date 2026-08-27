import React from "react";
import {
  FiSearch,
  FiFilter,
  FiEye,
  FiEdit,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiRotateCcw,
  FiUser
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import { classifyFollowUpStatus } from "../../utils/dateUtils";

const HomeVisitHistoryTable = ({
  homeVisits = [],
  patients = [],
  search = "",
  setSearch,
  patientFilter = "All",
  setPatientFilter,
  reasonFilter = "All",
  setReasonFilter,
  statusFilter = "All",
  setStatusFilter,
  adherenceFilter = "All",
  setAdherenceFilter,
  referralFilter = "All",
  setReferralFilter,
  dateFilter = "All Dates",
  setDateFilter,
  customDateStart = "",
  setCustomDateStart,
  customDateEnd = "",
  setCustomDateEnd,
  currentPage = 1,
  setCurrentPage,
  totalPages = 1,
  paginatedVisits = [],
  totalFilteredCount = 0,
  onViewClick,
  onEditClick,
  onDeleteClick,
  onResetFilters,
}) => {
  const navigate = useNavigate();

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Completed":
        return { bg: "#E8F5E9", color: "#2E7D32", label: "Completed" };
      case "Overdue":
        return { bg: "#FFEBEE", color: "#C62828", label: "Overdue" };
      case "Due Today":
        return { bg: "#FFF3E0", color: "#EF6C00", label: "Due Today" };
      case "Scheduled":
        return { bg: "#E0F2FE", color: "#0284C7", label: "Scheduled" };
      default:
        return { bg: "#F1F5F9", color: "#475569", label: status || "Not Scheduled" };
    }
  };

  const formatBp = (visit) => {
    const cm = visit.clinicalMeasurements || {};
    const sys = cm.systolic || visit.systolic;
    const dia = cm.diastolic || visit.diastolic;
    if (sys && dia) return `${sys}/${dia} mmHg`;
    if (visit.bloodPressure) return visit.bloodPressure;
    return "N/A";
  };

  const formatWeight = (visit) => {
    const cm = visit.clinicalMeasurements || {};
    const w = cm.weight || visit.weight;
    if (w) return `${w} kg`;
    return "N/A";
  };

  return (
    <div style={styles.card} className="card-responsive">
      {/* Title Header */}
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.title}>Home Visit History</h2>
          <p style={styles.subtitle}>
            Showing {totalFilteredCount} home visit records
          </p>
        </div>

        <button style={styles.resetFiltersBtn} onClick={onResetFilters} title="Reset all filters">
          <FiRotateCcw style={{ marginRight: "4px" }} /> Reset Filters
        </button>
      </div>

      {/* SEARCH AND FILTERS BAR */}
      <div style={styles.filterSection}>
        {/* Search Bar */}
        <div style={styles.searchWrap}>
          <FiSearch style={styles.searchIcon} />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search patient name or patient ID..."
            style={styles.searchInput}
          />
        </div>

        {/* Filters Grid */}
        <div style={styles.filtersGrid}>
          {/* Patient Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}><FiFilter style={{ marginRight: "3px" }} /> Patient</label>
            <select
              value={patientFilter}
              onChange={(e) => {
                setPatientFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectInput}
            >
              <option value="All">All Patients</option>
              {patients.map((p) => {
                const id = p.patientId || p._id;
                const name = p.patientName || p.fullName || p.name;
                return (
                  <option key={id} value={id}>
                    {name} ({id})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Reason Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Visit Reason</label>
            <select
              value={reasonFilter}
              onChange={(e) => {
                setReasonFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectInput}
            >
              <option value="All">All Reasons</option>
              <option value="Routine Follow-up">Routine Follow-up</option>
              <option value="Medication Follow-up">Medication Follow-up</option>
              <option value="AI High-Risk Follow-up">AI High-Risk Follow-up</option>
              <option value="Maternal Health Follow-up">Maternal Health Follow-up</option>
              <option value="Child Health Follow-up">Child Health Follow-up</option>
              <option value="Post-Referral Follow-up">Post-Referral Follow-up</option>
              <option value="New Symptoms">New Symptoms</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Status Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Follow-up Status</label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectInput}
            >
              <option value="All">All Statuses</option>
              <option value="Due Today">Due Today</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
              <option value="Not Scheduled">Not Scheduled</option>
            </select>
          </div>

          {/* Medication Adherence Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Medication Adherence</label>
            <select
              value={adherenceFilter}
              onChange={(e) => {
                setAdherenceFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectInput}
            >
              <option value="All">All Adherence</option>
              <option value="Taking regularly">Taking regularly</option>
              <option value="Occasionally missing doses">Occasionally missing doses</option>
              <option value="Frequently missing doses">Frequently missing doses</option>
              <option value="Not taking medication">Not taking medication</option>
              <option value="Not applicable">Not applicable</option>
            </select>
          </div>

          {/* Referral Status Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Referral Status</label>
            <select
              value={referralFilter}
              onChange={(e) => {
                setReferralFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectInput}
            >
              <option value="All">All Referrals</option>
              <option value="No Referral">No Referral</option>
              <option value="Referral Pending">Referral Pending</option>
              <option value="Referred to PHC">Referred to PHC</option>
              <option value="Referred to CHC">Referred to CHC</option>
              <option value="Referred to District Hospital">Referred to District Hospital</option>
              <option value="Referral Completed">Referral Completed</option>
            </select>
          </div>

          {/* Date Range Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Date Filter</label>
            <select
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectInput}
            >
              <option value="All Dates">All Dates</option>
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
              <option value="Custom Range">Custom Range</option>
            </select>
          </div>
        </div>

        {dateFilter === "Custom Range" && (
          <div style={styles.customDateRow}>
            <div>
              <label style={styles.filterLabel}>From Date</label>
              <input
                type="date"
                value={customDateStart}
                onChange={(e) => setCustomDateStart(e.target.value)}
                style={styles.selectInput}
              />
            </div>
            <div>
              <label style={styles.filterLabel}>To Date</label>
              <input
                type="date"
                value={customDateEnd}
                onChange={(e) => setCustomDateEnd(e.target.value)}
                style={styles.selectInput}
              />
            </div>
          </div>
        )}
      </div>

      {/* TABLE CONTENT */}
      {paginatedVisits.length === 0 ? (
        <div style={styles.emptyBox}>
          <div style={{ fontSize: "36px", marginBottom: "8px" }}>🏡</div>
          <h3 style={styles.emptyTitle}>
            {homeVisits.length === 0 ? "No home visits recorded yet." : "No matching home visits found."}
          </h3>
          <p style={styles.emptySub}>
            {homeVisits.length === 0
              ? "Click '+ Record Home Visit' above to add your first patient home visit."
              : "Try adjusting your search query or clear the active filters."}
          </p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={styles.th}>Patient</th>
                <th style={styles.th}>Visit Date</th>
                <th style={styles.th}>Reason</th>
                <th style={styles.th}>BP</th>
                <th style={styles.th}>Weight</th>
                <th style={styles.th}>Medication Adherence</th>
                <th style={styles.th}>Next Follow-up</th>
                <th style={styles.th}>Status</th>
                <th style={styles.thRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedVisits.map((v) => {
                const computedStatus = classifyFollowUpStatus(v.nextFollowUpDate, v.followUpStatus);
                const badge = getStatusBadgeStyle(computedStatus);
                const vId = v.visitId || v._id;

                return (
                  <tr key={vId} style={styles.tr}>
                    <td style={styles.td}>
                      <button
                        onClick={() => navigate(`/patient-details?id=${v.patientId}`)}
                        style={styles.patientLink}
                        title="Open Patient EHR"
                      >
                        <FiUser style={{ marginRight: "4px", color: "#1976D2" }} />
                        <strong>{v.patientName}</strong>
                        <span style={styles.patientIdTag}>({v.patientId})</span>
                      </button>
                    </td>

                    <td style={styles.td}>{v.visitDate || "N/A"}</td>

                    <td style={styles.td}>
                      {v.reasonForVisit === "Other" && v.customReason
                        ? v.customReason
                        : v.reasonForVisit || "Routine Follow-up"}
                    </td>

                    <td style={styles.td}>
                      <strong style={{ color: "#334155" }}>{formatBp(v)}</strong>
                    </td>

                    <td style={styles.td}>{formatWeight(v)}</td>

                    <td style={styles.td}>
                      <span style={styles.adherenceText}>
                        {v.medicationAdherence || "Taking regularly"}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <strong>{v.nextFollowUpDate || "Not Scheduled"}</strong>
                    </td>

                    <td style={styles.td}>
                      <span style={{ ...styles.badge, backgroundColor: badge.bg, color: badge.color }}>
                        {badge.label}
                      </span>
                    </td>

                    <td style={styles.tdRight}>
                      <div style={styles.actionsFlex}>
                        <button
                          style={styles.iconActionBtnView}
                          onClick={() => onViewClick(v)}
                          title="View Home Visit Details"
                        >
                          <FiEye /> View
                        </button>

                        <button
                          style={styles.iconActionBtnEdit}
                          onClick={() => onEditClick(v)}
                          title="Edit Home Visit"
                        >
                          <FiEdit /> Edit
                        </button>

                        <button
                          style={styles.iconActionBtnDelete}
                          onClick={() => onDeleteClick(vId)}
                          title="Delete Record"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* PAGINATION FOOTER */}
      {totalPages > 1 && (
        <div style={styles.paginationRow}>
          <span style={styles.pageInfo}>
            Page {currentPage} of {totalPages} ({totalFilteredCount} total visits)
          </span>

          <div style={styles.pageBtnGroup}>
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              style={{ ...styles.pageBtn, opacity: currentPage <= 1 ? 0.5 : 1 }}
            >
              <FiChevronLeft /> Previous
            </button>

            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              style={{ ...styles.pageBtn, opacity: currentPage >= totalPages ? 0.5 : 1 }}
            >
              Next <FiChevronRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "24px",
    border: "1px solid #E2E8F0",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.03)",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "12px",
  },
  title: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0F172A",
    margin: "0 0 4px 0",
  },
  subtitle: {
    fontSize: "13px",
    color: "#64748B",
    margin: 0,
  },
  resetFiltersBtn: {
    display: "inline-flex",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    color: "#475569",
    border: "1px solid #CBD5E1",
    borderRadius: "8px",
    padding: "8px 14px",
    fontSize: "12.5px",
    fontWeight: "700",
    cursor: "pointer",
  },
  filterSection: {
    backgroundColor: "#F8FAFC",
    borderRadius: "12px",
    padding: "16px",
    border: "1px solid #E2E8F0",
    marginBottom: "20px",
  },
  searchWrap: {
    position: "relative",
    marginBottom: "14px",
  },
  searchIcon: {
    position: "absolute",
    left: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#94A3B8",
    fontSize: "18px",
  },
  searchInput: {
    width: "100%",
    padding: "10px 14px 10px 42px",
    borderRadius: "10px",
    border: "1px solid #CBD5E1",
    fontSize: "14px",
    backgroundColor: "#FFFFFF",
    color: "#0F172A",
    outline: "none",
    boxSizing: "border-box",
  },
  filtersGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "12px",
  },
  filterGroup: {
    display: "flex",
    flexDirection: "column",
  },
  filterLabel: {
    fontSize: "11.5px",
    fontWeight: "700",
    color: "#475569",
    marginBottom: "4px",
  },
  selectInput: {
    padding: "8px 10px",
    borderRadius: "8px",
    border: "1px solid #CBD5E1",
    fontSize: "13px",
    backgroundColor: "#FFFFFF",
    color: "#1E293B",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  customDateRow: {
    display: "flex",
    gap: "12px",
    marginTop: "12px",
  },
  emptyBox: {
    padding: "40px",
    textAlign: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: "12px",
    color: "#64748B",
  },
  emptyTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#334155",
    margin: "0 0 6px 0",
  },
  emptySub: {
    fontSize: "13px",
    margin: 0,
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
    padding: "12px 14px",
    textAlign: "left",
    fontWeight: "700",
    color: "#475569",
  },
  thRight: {
    padding: "12px 14px",
    textAlign: "right",
    fontWeight: "700",
    color: "#475569",
  },
  tr: {
    borderBottom: "1px solid #F1F5F9",
  },
  td: {
    padding: "12px 14px",
    color: "#334155",
  },
  tdRight: {
    padding: "12px 14px",
    textAlign: "right",
  },
  patientLink: {
    background: "none",
    border: "none",
    color: "#1976D2",
    cursor: "pointer",
    padding: 0,
    fontSize: "13.5px",
    display: "inline-flex",
    alignItems: "center",
  },
  patientIdTag: {
    color: "#64748B",
    fontSize: "12px",
    fontWeight: "normal",
    marginLeft: "4px",
  },
  adherenceText: {
    fontSize: "12.5px",
    color: "#334155",
  },
  badge: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: "12px",
    fontSize: "11.5px",
    fontWeight: "700",
  },
  actionsFlex: {
    display: "inline-flex",
    gap: "6px",
    justifyContent: "flex-end",
  },
  iconActionBtnView: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    backgroundColor: "#EFF6FF",
    color: "#1D4ED8",
    border: "1px solid #BFDBFE",
    borderRadius: "6px",
    padding: "5px 10px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
  iconActionBtnEdit: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    backgroundColor: "#FEF3C7",
    color: "#D97706",
    border: "1px solid #FDE68A",
    borderRadius: "6px",
    padding: "5px 10px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
  },
  iconActionBtnDelete: {
    display: "inline-flex",
    alignItems: "center",
    backgroundColor: "#FEE2E2",
    color: "#DC2626",
    border: "1px solid #FCA5A5",
    borderRadius: "6px",
    padding: "5px 8px",
    fontSize: "12px",
    cursor: "pointer",
  },
  paginationRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "20px",
    paddingTop: "16px",
    borderTop: "1px solid #E2E8F0",
  },
  pageInfo: {
    fontSize: "13px",
    color: "#64748B",
  },
  pageBtnGroup: {
    display: "flex",
    gap: "8px",
  },
  pageBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    backgroundColor: "#FFFFFF",
    color: "#334155",
    border: "1px solid #CBD5E1",
    borderRadius: "8px",
    padding: "6px 14px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
  },
};

export default HomeVisitHistoryTable;
