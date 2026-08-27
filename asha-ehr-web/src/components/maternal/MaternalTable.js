import React, { useState, useMemo, useCallback } from "react";
import {
  FiEye,
  FiEdit,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiChevronDown,
} from "react-icons/fi";

const MaternalTable = ({
  maternalRecords = [],
  onViewDetails,
  onEditRecord,
  onDeleteRecord,
  onViewProfile,
  onEditMother,
  onDeleteMother,
}) => {
  const handleView = onViewDetails || onViewProfile || (() => {});
  const handleEdit = onEditRecord || onEditMother || (() => {});
  const handleDelete = onDeleteRecord || onDeleteMother || (() => {});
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

  const sortData = useCallback(
    (list) => {
      return [...list].sort((a, b) => {
        let valA = a[sortField] || a.motherName || "";
        let valB = b[sortField] || b.motherName || "";

        if (typeof valA === "string") valA = valA.toLowerCase();
        if (typeof valB === "string") valB = valB.toLowerCase();

        if (valA < valB) return sortDirection === "asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    },
    [sortField, sortDirection]
  );

  const sortedRecords = useMemo(() => sortData(maternalRecords), [maternalRecords, sortData]);
  const totalPages = Math.ceil(sortedRecords.length / pageSize) || 1;
  const paginatedRecords = sortedRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const renderSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? <FiChevronUp style={{ marginLeft: 4 }} /> : <FiChevronDown style={{ marginLeft: 4 }} />;
  };

  // Helper for automated risk badge evaluation
  const getRiskFlags = (m) => {
    const flags = [];
    if (m.highRisk) flags.push({ label: "High Risk Flag", color: "#D32F2F", bg: "#FFEBEE" });

    // BP Check
    if (m.bloodPressure) {
      const parts = m.bloodPressure.split("/");
      const sys = parseInt(parts[0], 10);
      const dia = parseInt(parts[1], 10);
      if ((sys && sys >= 140) || (dia && dia >= 90)) {
        flags.push({ label: "High BP", color: "#C62828", bg: "#FFEBEE" });
      }
    }

    // Hb / Anemia Check
    if (m.hemoglobin && Number(m.hemoglobin) < 11) {
      flags.push({ label: `Low Hb (${m.hemoglobin}g)`, color: "#EF6C00", bg: "#FFF3E0" });
    }

    // Age Risk
    if (m.age && (Number(m.age) < 18 || Number(m.age) > 35)) {
      flags.push({ label: `Age Risk (${m.age}y)`, color: "#7B1FA2", bg: "#F3E5F5" });
    }

    if (flags.length === 0) {
      flags.push({ label: "Normal Pregnancy", color: "#2E7D32", bg: "#E8F5E9" });
    }

    return flags;
  };

  return (
    <div style={styles.cardContainer}>
      <div style={styles.tableHeaderRow}>
        <h3 style={styles.tableTitle}>
          🤰 Maternal Health Registrations ({maternalRecords.length})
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

      <div style={styles.tableWrapper} className="table-responsive">
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Mother ID</th>
              <th style={styles.th} onClick={() => handleSort("motherName")}>
                Mother Name {renderSortIcon("motherName")}
              </th>
              <th style={styles.th} onClick={() => handleSort("age")}>
                Age / Blood {renderSortIcon("age")}
              </th>
              <th style={styles.th} onClick={() => handleSort("village")}>
                Village {renderSortIcon("village")}
              </th>
              <th style={styles.th} onClick={() => handleSort("edd")}>
                EDD / Stage {renderSortIcon("edd")}
              </th>
              <th style={styles.th}>Vitals (Hb / BP / Wt)</th>
              <th style={styles.th}>Risk Factors</th>
              <th style={styles.th} onClick={() => handleSort("ancVisits")}>
                ANC Visits {renderSortIcon("ancVisits")}
              </th>
              <th style={{ ...styles.th, textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRecords.length > 0 ? (
              paginatedRecords.map((m, idx) => {
                const formattedId = m._id ? `#MTH-${m._id.slice(-6).toUpperCase()}` : `#MTH-${idx + 101}`;
                const riskFlags = getRiskFlags(m);

                return (
                  <tr key={m._id || idx} style={styles.tr}>
                    <td style={styles.td}>
                      <span style={styles.idBadge}>{formattedId}</span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.nameCell}>
                        <div style={styles.avatarCircle}>
                          {m.motherName ? m.motherName[0].toUpperCase() : "M"}
                        </div>
                        <div>
                          <strong style={styles.nameText}>{m.motherName || m.name || "Mother Record"}</strong>
                          <div style={styles.subDetailText}>{m.mobile || "No Mobile"}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      {m.age ? `${m.age} yrs` : "N/A"} • <span style={styles.bloodBadge}>{m.bloodGroup || "N/A"}</span>
                    </td>
                    <td style={styles.td}>{m.village || "N/A"}</td>
                    <td style={styles.td}>
                      <div>
                        <strong>{m.edd || "N/A"}</strong>
                        <div style={styles.subDetailText}>
                          {m.pregnancyMonth ? `Month ${m.pregnancyMonth} (~Week ${m.pregnancyMonth * 4})` : "Active Pregnancy"}
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.vitalsCol}>
                        <span>Hb: <strong>{m.hemoglobin ? `${m.hemoglobin} g/dL` : "N/A"}</strong></span>
                        <span>BP: <strong>{m.bloodPressure || "N/A"}</strong></span>
                        <span>Wt: <strong>{m.weight ? `${m.weight} kg` : "N/A"}</strong></span>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.riskFlagsWrapper}>
                        {riskFlags.map((rf, rIdx) => (
                          <span
                            key={rIdx}
                            style={{
                              ...styles.riskChip,
                              backgroundColor: rf.bg,
                              color: rf.color,
                            }}
                          >
                            {rf.label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.ancBadge,
                          backgroundColor: m.ancVisits >= 4 ? "#E8F5E9" : "#FFF3E0",
                          color: m.ancVisits >= 4 ? "#2E7D32" : "#EF6C00",
                        }}
                      >
                        {m.ancVisits ? `ANC ${m.ancVisits} / 4` : "ANC 1 Pending"}
                      </span>
                    </td>
                    <td style={{ ...styles.td, textAlign: "center" }}>
                      <div style={styles.actionGroup}>
                        <button
                          style={{ ...styles.actionBtn, ...styles.viewBtn }}
                          onClick={() => handleView(m)}
                          title="View Profile & ANC Timeline"
                        >
                          <FiEye />
                        </button>
                        <button
                          style={{ ...styles.actionBtn, ...styles.editBtn }}
                          onClick={() => handleEdit(m)}
                          title="Edit Maternal Record"
                        >
                          <FiEdit />
                        </button>
                        <button
                          style={{ ...styles.actionBtn, ...styles.deleteBtn }}
                          onClick={() => handleDelete(m)}
                          title="Delete Record"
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
                <td colSpan={9} style={styles.emptyTd}>
                  No maternal health records match the active criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div style={styles.paginationRow}>
        <span style={styles.paginationText}>
          Showing {maternalRecords.length ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
          {Math.min(currentPage * pageSize, maternalRecords.length)} of {maternalRecords.length} records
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
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    backgroundColor: "#FCE4EC",
    color: "#C2185B",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "14px",
  },
  nameText: {
    color: "#102A43",
    display: "block",
  },
  subDetailText: {
    fontSize: "11px",
    color: "#78909C",
  },
  bloodBadge: {
    backgroundColor: "#FFEBEE",
    color: "#C2185B",
    padding: "2px 6px",
    borderRadius: "4px",
    fontWeight: "700",
    fontSize: "11px",
  },
  vitalsCol: {
    display: "flex",
    flexDirection: "column",
    fontSize: "11px",
    gap: "1px",
    color: "#455A64",
  },
  riskFlagsWrapper: {
    display: "flex",
    flexWrap: "wrap",
    gap: "4px",
  },
  riskChip: {
    fontSize: "10px",
    fontWeight: "700",
    padding: "2px 6px",
    borderRadius: "6px",
  },
  ancBadge: {
    display: "inline-block",
    padding: "4px 8px",
    borderRadius: "10px",
    fontSize: "11px",
    fontWeight: "700",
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
  },
  viewBtn: {
    backgroundColor: "#FCE4EC",
    color: "#C2185B",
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

export default MaternalTable;
