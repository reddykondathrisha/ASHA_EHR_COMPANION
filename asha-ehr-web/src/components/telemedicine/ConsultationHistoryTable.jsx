import React from "react";
import {
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaTrash,
  FaFilePrescription,
  FaChevronLeft,
  FaChevronRight,
  FaCalendarAlt,
  FaUserMd,
  FaUser,
  FaInbox,
  FaStethoscope,
  FaCheckCircle,
  FaClock,
  FaShareSquare
} from "react-icons/fa";

const ConsultationHistoryTable = ({
  consultations = [],
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  doctorFilter = "All",
  setDoctorFilter,
  followUpFilter = "All",
  setFollowUpFilter,
  sortBy,
  setSortBy,
  currentPage,
  setCurrentPage,
  totalPages,
  paginatedConsultations,
  totalFilteredCount,
  onOpenDoctorReview,
  onViewDoctorResponse,
  onDeleteClick,
  onResetFilters,
  activeRole = "worker"
}) => {
  const uniqueDoctors = Array.from(
    new Set(consultations.map((c) => c.doctorName).filter(Boolean))
  );

  const isDoctor = activeRole === "doctor";

  const getStatusBadge = (status) => {
    const s = (status || "PENDING").toUpperCase();
    let bg = "#FFF3E0";
    let color = "#E65100";
    let icon = <FaClock size={11} style={{ marginRight: "4px" }} />;
    let text = "PENDING";

    if (s.includes("COMPLET")) {
      bg = "#E8F5E9";
      color = "#2E7D32";
      icon = <FaCheckCircle size={11} style={{ marginRight: "4px" }} />;
      text = "COMPLETED";
    } else if (s.includes("REFER")) {
      bg = "#FFEBEE";
      color = "#C62828";
      icon = <FaShareSquare size={11} style={{ marginRight: "4px" }} />;
      text = "REFERRED";
    } else if (s.includes("REVIEW")) {
      bg = "#E3F2FD";
      color = "#1565C0";
      icon = <FaStethoscope size={11} style={{ marginRight: "4px" }} />;
      text = "IN REVIEW";
    }

    return (
      <span
        style={{
          backgroundColor: bg,
          color: color,
          padding: "4px 10px",
          borderRadius: "20px",
          fontSize: "12px",
          fontWeight: "800",
          display: "inline-flex",
          alignItems: "center"
        }}
      >
        {icon}
        {text}
      </span>
    );
  };

  return (
    <div style={styles.tableCard}>
      {/* Search & Filter Bar */}
      <div style={styles.filterBar}>
        <div style={styles.searchBox}>
          <FaSearch color="#94A3B8" style={{ marginRight: "8px" }} />
          <input
            type="text"
            placeholder="Search Patient Name, ID, Doctor, Symptoms, Impression..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filtersGroup}>
          {/* Status Filter */}
          <div style={styles.filterWrapper}>
            <FaFilter color="#64748B" style={{ marginRight: "6px" }} />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectFilter}
            >
              <option value="All">All Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="COMPLETED">Completed</option>
              <option value="REFERRED">Referred</option>
            </select>
          </div>

          {/* Doctor Filter */}
          <div style={styles.filterWrapper}>
            <select
              value={doctorFilter}
              onChange={(e) => {
                setDoctorFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectFilter}
            >
              <option value="All">All Doctors</option>
              {uniqueDoctors.map((doc) => (
                <option key={doc} value={doc}>
                  {doc}
                </option>
              ))}
            </select>
          </div>

          {/* Follow-up Pending Filter */}
          <div style={styles.filterWrapper}>
            <select
              value={followUpFilter}
              onChange={(e) => {
                setFollowUpFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectFilter}
            >
              <option value="All">All Follow-ups</option>
              <option value="HasFollowUp">Has Follow-up Date</option>
              <option value="NoFollowUp">No Follow-up</option>
            </select>
          </div>

          {/* Sort Selector */}
          <div style={styles.filterWrapper}>
            <FaSortAmountDown color="#64748B" style={{ marginRight: "6px" }} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={styles.selectFilter}
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="name_asc">Patient A - Z</option>
              <option value="name_desc">Patient Z - A</option>
            </select>
          </div>

          {/* Reset Filters Button */}
          {(search || statusFilter !== "All" || doctorFilter !== "All" || followUpFilter !== "All") && (
            <button onClick={onResetFilters} style={styles.resetBtn} title="Reset all filters">
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Table Section */}
      <div style={styles.tableContainer}>
        {paginatedConsultations.length === 0 ? (
          <div style={styles.emptyState}>
            <FaInbox size={42} color="#CBD5E1" style={{ marginBottom: "12px" }} />
            <h4 style={styles.emptyTitle}>No Consultations Found</h4>
            <p style={styles.emptyText}>
              {search || statusFilter !== "All"
                ? "No matching records found for the applied search filters."
                : "No doctor consultations recorded yet."}
            </p>
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Patient</th>
                <th style={styles.th}>Assigned Doctor</th>
                <th style={styles.th}>Symptoms / Reason</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Follow-up Date</th>
                <th style={{ ...styles.th, textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedConsultations.map((item) => {
                const isEmergency = Boolean(item.emergency === true || item.emergency === "true");

                return (
                  <tr
                    key={item._id || item.consultationId}
                    style={{
                      ...styles.tr,
                      backgroundColor: isEmergency ? "#FFF0F0" : undefined,
                      borderLeft: isEmergency ? "5px solid #D32F2F" : "none"
                    }}
                  >
                    {/* Patient Info */}
                    <td style={styles.td}>
                      <div style={styles.patientCell}>
                        <div style={{ ...styles.patientAvatar, backgroundColor: isEmergency ? "#FFCDD2" : "#E3F2FD" }}>
                          <FaUser size={12} color={isEmergency ? "#D32F2F" : "#1976D2"} />
                        </div>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span style={{ ...styles.patientName, color: isEmergency ? "#B71C1C" : "#0D47A1" }}>
                              {item.patientName || item.name || "Patient"}
                            </span>
                            {isEmergency && (
                              <span style={styles.emergencyTag}>URGENT</span>
                            )}
                          </div>
                          <div style={styles.patientSubtext}>
                            ID: {item.patientId || "N/A"}{item.age ? ` • ${item.age} yrs` : ""}{item.village ? ` • ${item.village}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Doctor Info */}
                    <td style={styles.td}>
                      <div style={styles.doctorCell}>
                        <span style={styles.doctorName}>
                          <FaUserMd size={12} color="#0D47A1" style={{ marginRight: "5px" }} />
                          {item.doctorName || "Dr. Priya Sharma"}
                        </span>
                        <span style={styles.doctorSpec}>{item.specialization || "General Physician"}</span>
                      </div>
                    </td>

                    {/* Symptoms / Reason */}
                    <td style={styles.td}>
                      <span style={styles.symptomsText}>
                        {item.symptoms || "General Clinical Review"}
                      </span>
                    </td>

                    {/* Status */}
                    <td style={styles.td}>{getStatusBadge(item.status)}</td>

                    {/* Follow-up Date */}
                    <td style={styles.td}>
                      <span style={styles.dateCell}>
                        <FaCalendarAlt size={12} color="#ED6C02" style={{ marginRight: "5px" }} />
                        {item.followUpDate || "No Follow-up"}
                      </span>
                    </td>

                    {/* Action Buttons */}
                    <td style={{ ...styles.td, textAlign: "right" }}>
                      <div style={styles.actionGroup}>
                        {isDoctor ? (
                          <button
                            onClick={() => onOpenDoctorReview(item)}
                            style={styles.reviewBtn}
                            title="Review Patient EHR and Enter Clinical Assessment"
                          >
                            <FaStethoscope size={13} style={{ marginRight: "4px" }} /> Review Consultation
                          </button>
                        ) : (
                          <button
                            onClick={() => onViewDoctorResponse(item)}
                            style={styles.viewResponseBtn}
                            title="View Doctor Clinical Response & Prescription"
                          >
                            <FaFilePrescription size={13} style={{ marginRight: "4px" }} /> View Doctor Response
                          </button>
                        )}

                        <button
                          onClick={() => onDeleteClick(item._id || item.consultationId)}
                          style={styles.deleteBtn}
                          title="Delete Consultation Record"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div style={styles.paginationFooter}>
          <span style={styles.pageInfo}>
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalFilteredCount} total records)
          </span>

          <div style={styles.pageControls}>
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{
                ...styles.pageBtn,
                opacity: currentPage === 1 ? 0.5 : 1,
                cursor: currentPage === 1 ? "not-allowed" : "pointer"
              }}
            >
              <FaChevronLeft style={{ marginRight: "4px" }} /> Prev
            </button>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              style={{
                ...styles.pageBtn,
                opacity: currentPage === totalPages ? 0.5 : 1,
                cursor: currentPage === totalPages ? "not-allowed" : "pointer"
              }}
            >
              Next <FaChevronRight style={{ marginLeft: "4px" }} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  tableCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "14px",
    padding: "20px 24px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
    border: "1px solid #E3EBEF",
    marginBottom: "30px"
  },
  filterBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "14px"
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    border: "1px solid #CBD5E1",
    borderRadius: "10px",
    padding: "8px 14px",
    width: "320px",
    maxWidth: "100%"
  },
  searchInput: {
    border: "none",
    backgroundColor: "transparent",
    outline: "none",
    fontSize: "13px",
    color: "#1E293B",
    width: "100%"
  },
  filtersGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap"
  },
  filterWrapper: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    border: "1px solid #CBD5E1",
    borderRadius: "10px",
    padding: "4px 10px"
  },
  selectFilter: {
    border: "none",
    backgroundColor: "transparent",
    outline: "none",
    fontSize: "13px",
    fontWeight: "600",
    color: "#334155",
    cursor: "pointer"
  },
  resetBtn: {
    backgroundColor: "#EFF6FF",
    color: "#2563EB",
    border: "1px solid #BFDBFE",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer"
  },
  tableContainer: {
    overflowX: "auto"
  },
  table: {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0 8px"
  },
  tableHeaderRow: {
    backgroundColor: "#F1F5F9"
  },
  th: {
    padding: "12px 14px",
    fontSize: "12px",
    fontWeight: "700",
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    textAlign: "left",
    borderBottom: "2px solid #E2E8F0"
  },
  tr: {
    backgroundColor: "#FFFFFF",
    transition: "all 0.2s ease",
    boxShadow: "0 1px 3px rgba(0,0,0,0.02)"
  },
  td: {
    padding: "12px 14px",
    fontSize: "13px",
    color: "#334155",
    borderBottom: "1px solid #F1F5F9",
    verticalAlign: "middle"
  },
  patientCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  patientAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0
  },
  patientName: {
    fontWeight: "700",
    fontSize: "14px"
  },
  emergencyTag: {
    backgroundColor: "#DC2626",
    color: "#FFFFFF",
    fontSize: "9px",
    fontWeight: "800",
    padding: "1px 5px",
    borderRadius: "4px"
  },
  patientSubtext: {
    fontSize: "11px",
    color: "#64748B"
  },
  doctorCell: {
    display: "flex",
    flexDirection: "column"
  },
  doctorName: {
    fontWeight: "700",
    color: "#0F172A",
    fontSize: "13px",
    display: "flex",
    alignItems: "center"
  },
  doctorSpec: {
    fontSize: "11px",
    color: "#64748B"
  },
  symptomsText: {
    fontSize: "12px",
    color: "#334155",
    maxWidth: "180px",
    display: "block",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis"
  },
  dateCell: {
    fontSize: "12px",
    color: "#475569",
    fontWeight: "600",
    display: "flex",
    alignItems: "center"
  },
  actionGroup: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "6px"
  },
  reviewBtn: {
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center"
  },
  viewResponseBtn: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    border: "1px solid #C8E6C9",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center"
  },
  deleteBtn: {
    backgroundColor: "#FFEBEE",
    color: "#C62828",
    border: "1px solid #FFCDD2",
    borderRadius: "8px",
    padding: "6px 8px",
    cursor: "pointer"
  },
  emptyState: {
    padding: "40px 20px",
    textAlign: "center"
  },
  emptyTitle: {
    margin: "0 0 6px 0",
    color: "#334155",
    fontSize: "16px",
    fontWeight: "700"
  },
  emptyText: {
    margin: 0,
    color: "#64748B",
    fontSize: "13px"
  },
  paginationFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "16px",
    marginTop: "16px",
    borderTop: "1px solid #F1F5F9"
  },
  pageInfo: {
    fontSize: "13px",
    color: "#64748B"
  },
  pageControls: {
    display: "flex",
    gap: "8px"
  },
  pageBtn: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #CBD5E1",
    borderRadius: "8px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#334155",
    display: "flex",
    alignItems: "center"
  }
};

export default ConsultationHistoryTable;
