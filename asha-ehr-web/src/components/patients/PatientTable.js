import React, { useState, useMemo } from "react";
import {
  FiEye,
  FiEdit,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiChevronDown,
} from "react-icons/fi";

const PatientTable = ({
  patients = [],
  onViewDetails,
  onEditPatient,
  onDeletePatient,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortedPatients = useMemo(() => {
    return [...patients].sort((a, b) => {
      let valA = a[sortField] || a.patientName || "";
      let valB = b[sortField] || b.patientName || "";

      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [patients, sortField, sortDirection]);

  const totalPages = Math.ceil(sortedPatients.length / pageSize) || 1;
  const paginatedPatients = sortedPatients.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const renderSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? <FiChevronUp style={{ marginLeft: 4 }} /> : <FiChevronDown style={{ marginLeft: 4 }} />;
  };

  return (
    <div style={styles.cardContainer}>
      <div style={styles.tableHeaderRow}>
        <h3 style={styles.tableTitle}>
          📋 Registered Patients ({patients.length})
        </h3>
        <div style={styles.pageSizeSelector}>
          <label style={styles.pageSizeLabel}>Rows per page:</label>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            style={styles.selectPageSize}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Patient ID</th>
              <th style={styles.th} onClick={() => handleSort("patientName")}>
                Patient Name {renderSortIcon("patientName")}
              </th>
              <th style={styles.th} onClick={() => handleSort("age")}>
                Age / Gender {renderSortIcon("age")}
              </th>
              <th style={styles.th} onClick={() => handleSort("village")}>
                Village {renderSortIcon("village")}
              </th>
              <th style={styles.th}>Phone Number</th>
              <th style={styles.th} onClick={() => handleSort("createdAt")}>
                Registration Date {renderSortIcon("createdAt")}
              </th>
              <th style={styles.th} onClick={() => handleSort("riskLevel")}>
                Health Status {renderSortIcon("riskLevel")}
              </th>
              <th style={{ ...styles.th, textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedPatients.length > 0 ? (
              paginatedPatients.map((p, idx) => {
                const formattedId = p._id ? `#PAT-${p._id.slice(-6).toUpperCase()}` : `#PAT-${idx + 101}`;
                return (
                  <tr key={p._id || idx} style={styles.tr}>
                    <td style={styles.td}>
                      <span style={styles.idBadge}>{formattedId}</span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.nameCell}>
                        <div style={styles.avatarCircle}>
                          {p.patientName ? p.patientName[0].toUpperCase() : "P"}
                        </div>
                        <div>
                          <strong style={styles.nameText}>{p.patientName || p.name || "Unknown"}</strong>
                          {p.symptoms && (
                            <div style={styles.symptomsText}>Symptoms: {p.symptoms}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      {p.age ? `${p.age} yrs` : "N/A"} • {p.gender || "N/A"}
                    </td>
                    <td style={styles.td}>{p.village || "N/A"}</td>
                    <td style={styles.td}>{p.phone || p.contact || "N/A"}</td>
                    <td style={styles.td}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN") : "N/A"}
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.statusBadge,
                          ...(p.riskLevel === "High"
                            ? styles.badgeRed
                            : p.riskLevel === "Moderate"
                            ? styles.badgeOrange
                            : styles.badgeGreen),
                        }}
                      >
                        {p.riskLevel ? `${p.riskLevel} Risk` : "Low Risk"}
                      </span>
                    </td>
                    <td style={{ ...styles.td, textAlign: "center" }}>
                      <div style={styles.actionGroup}>
                        <button
                          style={{ ...styles.actionBtn, ...styles.viewBtn }}
                          onClick={() => onViewDetails(p)}
                          title="View Profile Details"
                        >
                          <FiEye />
                        </button>
                        <button
                          style={{ ...styles.actionBtn, ...styles.editBtn }}
                          onClick={() => onEditPatient(p)}
                          title="Edit Patient"
                        >
                          <FiEdit />
                        </button>
                        <button
                          style={{ ...styles.actionBtn, ...styles.deleteBtn }}
                          onClick={() => onDeletePatient(p)}
                          title="Delete Patient"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} style={styles.emptyTd}>
                  No patients match the current search or filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div style={styles.paginationRow}>
        <span style={styles.paginationText}>
          Showing {patients.length ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
          {Math.min(currentPage * pageSize, patients.length)} of {patients.length} patients
        </span>
        <div style={styles.paginationBtns}>
          <button
            style={styles.pageBtn}
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            <FiChevronLeft /> Prev
          </button>
          <span style={styles.pageIndicator}>
            Page {currentPage} of {totalPages}
          </span>
          <button
            style={styles.pageBtn}
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next <FiChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  cardContainer: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    marginBottom: "28px",
  },
  tableHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "10px",
  },
  tableTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  pageSizeSelector: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  pageSizeLabel: {
    fontSize: "12px",
    color: "#78909C",
    fontWeight: "600",
  },
  selectPageSize: {
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    fontSize: "12px",
    backgroundColor: "#FAFAFA",
  },
  tableWrapper: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    backgroundColor: "#F4F8FC",
    color: "#0D47A1",
    padding: "12px 14px",
    fontSize: "13px",
    fontWeight: "700",
    borderBottom: "2px solid #E0E0E0",
    cursor: "pointer",
    userSelect: "none",
  },
  tr: {
    borderBottom: "1px solid #F0F4F8",
    transition: "background 0.15s ease",
  },
  td: {
    padding: "12px 14px",
    fontSize: "13px",
    color: "#263238",
  },
  idBadge: {
    backgroundColor: "#ECEFF1",
    color: "#455A64",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "700",
    fontFamily: "monospace",
  },
  nameCell: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  avatarCircle: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "13px",
  },
  nameText: {
    color: "#102A43",
    display: "block",
  },
  symptomsText: {
    fontSize: "11px",
    color: "#78909C",
  },
  statusBadge: {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "700",
  },
  badgeGreen: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
  },
  badgeOrange: {
    backgroundColor: "#FFF3E0",
    color: "#EF6C00",
  },
  badgeRed: {
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
  },
  actionGroup: {
    display: "flex",
    justifyContent: "center",
    gap: "6px",
  },
  actionBtn: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "none",
    fontSize: "14px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "transform 0.15s ease",
  },
  viewBtn: {
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
  },
  editBtn: {
    backgroundColor: "#FFF3E0",
    color: "#EF6C00",
  },
  deleteBtn: {
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
  },
  emptyTd: {
    textAlign: "center",
    padding: "30px",
    color: "#90A4AE",
    fontSize: "14px",
  },
  paginationRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "14px",
    marginTop: "10px",
    borderTop: "1px solid #ECEFF1",
    flexWrap: "wrap",
    gap: "10px",
  },
  paginationText: {
    fontSize: "12px",
    color: "#78909C",
  },
  paginationBtns: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  pageBtn: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 10px",
    fontSize: "12px",
    fontWeight: "600",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    cursor: "pointer",
  },
  pageIndicator: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#455A64",
  },
};

export default PatientTable;
