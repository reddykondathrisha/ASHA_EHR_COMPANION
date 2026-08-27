import React, { useState, useMemo, useCallback } from "react";
import {
  FiUsers,
  FiVideo,
  FiHeart,
  FiSmile,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiChevronDown,
} from "react-icons/fi";

const ReportTables = ({
  patients = [],
  consultations = [],
  maternal = [],
  children = [],
}) => {
  const [activeTab, setActiveTab] = useState("patients");

  // Pagination states per table
  const [patientsPage, setPatientsPage] = useState(1);
  const [consultationsPage, setConsultationsPage] = useState(1);
  const [maternalPage, setMaternalPage] = useState(1);
  const [childrenPage, setChildrenPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Sorting state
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

  // Helper sort function
  const sortData = useCallback((dataList, defaultNameKey) => {
    return [...dataList].sort((a, b) => {
      let valA = a[sortField] || a[defaultNameKey] || "";
      let valB = b[sortField] || b[defaultNameKey] || "";

      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [sortField, sortDirection]);

  const sortedPatients = useMemo(() => sortData(patients, "patientName"), [patients, sortData]);
  const sortedConsultations = useMemo(() => sortData(consultations, "patientName"), [consultations, sortData]);
  const sortedMaternal = useMemo(() => sortData(maternal, "motherName"), [maternal, sortData]);
  const sortedChildren = useMemo(() => sortData(children, "childName"), [children, sortData]);

  // Paginated Slices
  const paginatedPatients = sortedPatients.slice((patientsPage - 1) * pageSize, patientsPage * pageSize);
  const paginatedConsultations = sortedConsultations.slice((consultationsPage - 1) * pageSize, consultationsPage * pageSize);
  const paginatedMaternal = sortedMaternal.slice((maternalPage - 1) * pageSize, maternalPage * pageSize);
  const paginatedChildren = sortedChildren.slice((childrenPage - 1) * pageSize, childrenPage * pageSize);

  const totalPatientsPages = Math.ceil(patients.length / pageSize) || 1;
  const totalConsultationsPages = Math.ceil(consultations.length / pageSize) || 1;
  const totalMaternalPages = Math.ceil(maternal.length / pageSize) || 1;
  const totalChildrenPages = Math.ceil(children.length / pageSize) || 1;

  const renderSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === "asc" ? <FiChevronUp style={{ marginLeft: 4 }} /> : <FiChevronDown style={{ marginLeft: 4 }} />;
  };

  return (
    <div style={styles.cardContainer}>
      {/* Table Section Header with Tabs */}
      <div style={styles.tabHeader}>
        <div style={styles.tabGroup}>
          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "patients" ? styles.activeTabBtn : {}),
            }}
            onClick={() => setActiveTab("patients")}
          >
            <FiUsers style={{ marginRight: 6 }} /> Recent Patients ({patients.length})
          </button>

          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "consultations" ? styles.activeTabBtn : {}),
            }}
            onClick={() => setActiveTab("consultations")}
          >
            <FiVideo style={{ marginRight: 6 }} /> Teleconsultations ({consultations.length})
          </button>

          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "maternal" ? styles.activeTabBtn : {}),
            }}
            onClick={() => setActiveTab("maternal")}
          >
            <FiHeart style={{ marginRight: 6 }} /> Maternal Records ({maternal.length})
          </button>

          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "children" ? styles.activeTabBtn : {}),
            }}
            onClick={() => setActiveTab("children")}
          >
            <FiSmile style={{ marginRight: 6 }} /> Child Records ({children.length})
          </button>
        </div>

        {/* Rows Per Page Selector */}
        <div style={styles.pageSizeSelector}>
          <label style={styles.pageSizeLabel}>Rows per page:</label>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPatientsPage(1);
              setConsultationsPage(1);
              setMaternalPage(1);
              setChildrenPage(1);
            }}
            style={styles.selectPageSize}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
      </div>

      {/* Content Area */}
      <div style={styles.tableResponsiveWrapper}>
        {/* TAB 1: PATIENTS TABLE */}
        {activeTab === "patients" && (
          <div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} onClick={() => handleSort("patientName")}>
                    Patient Name {renderSortIcon("patientName")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("age")}>
                    Age / Gender {renderSortIcon("age")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("village")}>
                    Village {renderSortIcon("village")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("riskLevel")}>
                    Risk Status {renderSortIcon("riskLevel")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("vaccinationStatus")}>
                    Vaccination {renderSortIcon("vaccinationStatus")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("createdAt")}>
                    Registration Date {renderSortIcon("createdAt")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedPatients.length > 0 ? (
                  paginatedPatients.map((p, idx) => (
                    <tr key={p._id || idx} style={styles.tr}>
                      <td style={styles.td}>
                        <div style={styles.patientNameCell}>
                          <span style={styles.avatarCircle}>{p.patientName ? p.patientName[0].toUpperCase() : "P"}</span>
                          <div>
                            <span style={styles.nameText}>{p.patientName || p.name || "Unknown"}</span>
                            <div style={styles.subDetailText}>{p.phone || p.contact || "No Phone"}</div>
                          </div>
                        </div>
                      </td>
                      <td style={styles.td}>
                        {p.age ? `${p.age} yrs` : "N/A"} • {p.gender || "N/A"}
                      </td>
                      <td style={styles.td}>{p.village || "N/A"}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...(p.riskLevel === "High"
                              ? styles.badgeRed
                              : p.riskLevel === "Moderate"
                              ? styles.badgeOrange
                              : styles.badgeGreen),
                          }}
                        >
                          {p.riskLevel || "Low Risk"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...(p.vaccinationStatus === "Completed"
                              ? styles.badgeGreen
                              : styles.badgeOrange),
                          }}
                        >
                          {p.vaccinationStatus || "Pending"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {p.createdAt ? new Date(p.createdAt).toLocaleDateString("en-IN") : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={styles.emptyTd}>
                      No patient records matching current criteria
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div style={styles.paginationRow}>
              <span style={styles.paginationText}>
                Showing {patients.length ? (patientsPage - 1) * pageSize + 1 : 0} to{" "}
                {Math.min(patientsPage * pageSize, patients.length)} of {patients.length} patients
              </span>
              <div style={styles.paginationBtns}>
                <button
                  style={styles.pageBtn}
                  disabled={patientsPage === 1}
                  onClick={() => setPatientsPage(patientsPage - 1)}
                >
                  <FiChevronLeft /> Prev
                </button>
                <span style={styles.pageIndicator}>
                  Page {patientsPage} of {totalPatientsPages}
                </span>
                <button
                  style={styles.pageBtn}
                  disabled={patientsPage >= totalPatientsPages}
                  onClick={() => setPatientsPage(patientsPage + 1)}
                >
                  Next <FiChevronRight />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CONSULTATIONS TABLE */}
        {activeTab === "consultations" && (
          <div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} onClick={() => handleSort("patientName")}>
                    Patient {renderSortIcon("patientName")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("doctorName")}>
                    Doctor / Specialist {renderSortIcon("doctorName")}
                  </th>
                  <th style={styles.th}>Symptoms / Reason</th>
                  <th style={styles.th} onClick={() => handleSort("status")}>
                    Consultation Status {renderSortIcon("status")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("createdAt")}>
                    Date & Time {renderSortIcon("createdAt")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedConsultations.length > 0 ? (
                  paginatedConsultations.map((c, idx) => (
                    <tr key={c._id || idx} style={styles.tr}>
                      <td style={styles.td}>
                        <strong style={{ color: "#0D47A1" }}>{c.patientName || "Anonymous"}</strong>
                      </td>
                      <td style={styles.td}>{c.doctorName || c.doctor || "Dr. Telemedicine Specialist"}</td>
                      <td style={styles.td}>{c.symptoms || c.reason || "General Checkup"}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, ...styles.badgeBlue }}>
                          {c.status || "Completed"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {c.createdAt ? new Date(c.createdAt).toLocaleString("en-IN") : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={styles.emptyTd}>
                      No home visits logged
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div style={styles.paginationRow}>
              <span style={styles.paginationText}>
                Showing {consultations.length ? (consultationsPage - 1) * pageSize + 1 : 0} to{" "}
                {Math.min(consultationsPage * pageSize, consultations.length)} of {consultations.length} records
              </span>
              <div style={styles.paginationBtns}>
                <button
                  style={styles.pageBtn}
                  disabled={consultationsPage === 1}
                  onClick={() => setConsultationsPage(consultationsPage - 1)}
                >
                  <FiChevronLeft /> Prev
                </button>
                <span style={styles.pageIndicator}>
                  Page {consultationsPage} of {totalConsultationsPages}
                </span>
                <button
                  style={styles.pageBtn}
                  disabled={consultationsPage >= totalConsultationsPages}
                  onClick={() => setConsultationsPage(consultationsPage + 1)}
                >
                  Next <FiChevronRight />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MATERNAL RECORDS TABLE */}
        {activeTab === "maternal" && (
          <div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} onClick={() => handleSort("motherName")}>
                    Mother Name {renderSortIcon("motherName")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("age")}>
                    Age {renderSortIcon("age")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("village")}>
                    Village {renderSortIcon("village")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("edd")}>
                    EDD / Expected Delivery {renderSortIcon("edd")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("highRisk")}>
                    High Risk Status {renderSortIcon("highRisk")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("ancVisits")}>
                    ANC Visits {renderSortIcon("ancVisits")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedMaternal.length > 0 ? (
                  paginatedMaternal.map((m, idx) => (
                    <tr key={m._id || idx} style={styles.tr}>
                      <td style={styles.td}>
                        <strong style={{ color: "#C2185B" }}>{m.motherName || m.name || "Mother Record"}</strong>
                      </td>
                      <td style={styles.td}>{m.age ? `${m.age} yrs` : "N/A"}</td>
                      <td style={styles.td}>{m.village || "N/A"}</td>
                      <td style={styles.td}>{m.edd || m.dueDate || "N/A"}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...(m.highRisk ? styles.badgeRed : styles.badgeGreen),
                          }}
                        >
                          {m.highRisk ? "⚠️ HIGH RISK" : "Normal"}
                        </span>
                      </td>
                      <td style={styles.td}>{m.ancVisits ? `${m.ancVisits} visits` : "1 visit"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={styles.emptyTd}>
                      No maternal records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div style={styles.paginationRow}>
              <span style={styles.paginationText}>
                Showing {maternal.length ? (maternalPage - 1) * pageSize + 1 : 0} to{" "}
                {Math.min(maternalPage * pageSize, maternal.length)} of {maternal.length} records
              </span>
              <div style={styles.paginationBtns}>
                <button
                  style={styles.pageBtn}
                  disabled={maternalPage === 1}
                  onClick={() => setMaternalPage(maternalPage - 1)}
                >
                  <FiChevronLeft /> Prev
                </button>
                <span style={styles.pageIndicator}>
                  Page {maternalPage} of {totalMaternalPages}
                </span>
                <button
                  style={styles.pageBtn}
                  disabled={maternalPage >= totalMaternalPages}
                  onClick={() => setMaternalPage(maternalPage + 1)}
                >
                  Next <FiChevronRight />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CHILD RECORDS TABLE */}
        {activeTab === "children" && (
          <div>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} onClick={() => handleSort("childName")}>
                    Child Name {renderSortIcon("childName")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("motherName")}>
                    Mother Name {renderSortIcon("motherName")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("gender")}>
                    Gender {renderSortIcon("gender")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("age")}>
                    Age / DOB {renderSortIcon("age")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("nutritionStatus")}>
                    Nutrition Status {renderSortIcon("nutritionStatus")}
                  </th>
                  <th style={styles.th} onClick={() => handleSort("vaccinationStatus")}>
                    Vaccination Status {renderSortIcon("vaccinationStatus")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedChildren.length > 0 ? (
                  paginatedChildren.map((ch, idx) => (
                    <tr key={ch._id || idx} style={styles.tr}>
                      <td style={styles.td}>
                        <strong style={{ color: "#2E7D32" }}>{ch.childName || ch.name || "Child Record"}</strong>
                      </td>
                      <td style={styles.td}>{ch.motherName || "N/A"}</td>
                      <td style={styles.td}>{ch.gender || "N/A"}</td>
                      <td style={styles.td}>{ch.age || ch.dob || "N/A"}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...(ch.nutritionStatus === "Severe"
                              ? styles.badgeRed
                              : ch.nutritionStatus === "Moderate"
                              ? styles.badgeOrange
                              : styles.badgeGreen),
                          }}
                        >
                          {ch.nutritionStatus || "Normal"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            ...(ch.vaccinationStatus === "Completed"
                              ? styles.badgeGreen
                              : styles.badgeOrange),
                          }}
                        >
                          {ch.vaccinationStatus || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={styles.emptyTd}>
                      No child records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div style={styles.paginationRow}>
              <span style={styles.paginationText}>
                Showing {children.length ? (childrenPage - 1) * pageSize + 1 : 0} to{" "}
                {Math.min(childrenPage * pageSize, children.length)} of {children.length} records
              </span>
              <div style={styles.paginationBtns}>
                <button
                  style={styles.pageBtn}
                  disabled={childrenPage === 1}
                  onClick={() => setChildrenPage(childrenPage - 1)}
                >
                  <FiChevronLeft /> Prev
                </button>
                <span style={styles.pageIndicator}>
                  Page {childrenPage} of {totalChildrenPages}
                </span>
                <button
                  style={styles.pageBtn}
                  disabled={childrenPage >= totalChildrenPages}
                  onClick={() => setChildrenPage(childrenPage + 1)}
                >
                  Next <FiChevronRight />
                </button>
              </div>
            </div>
          </div>
        )}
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
  tabHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    borderBottom: "1px solid #ECEFF1",
    paddingBottom: "14px",
    marginBottom: "16px",
  },
  tabGroup: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  tabBtn: {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: "600",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FAFAFA",
    color: "#546E7A",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  activeTabBtn: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    borderColor: "#1976D2",
    boxShadow: "0 2px 6px rgba(25, 118, 210, 0.2)",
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
  tableResponsiveWrapper: {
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
  patientNameCell: {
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
    fontWeight: "700",
    color: "#102A43",
    display: "block",
  },
  subDetailText: {
    fontSize: "11px",
    color: "#78909C",
  },
  badge: {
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
  badgeBlue: {
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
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

export default ReportTables;
