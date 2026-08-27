import React, { useState, useMemo, useEffect } from "react";
import Card from "../ui/Card";
import Table from "../ui/Table";
import Button from "../ui/Button";
import Input from "../ui/Input";
import {
  FiSearch,
  FiFilter,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiEdit,
  FiTrash2,
  FiActivity,
  FiMapPin,
  FiRefreshCw,
  FiEye,
} from "react-icons/fi";
import {
  getNormalizedVaccinationStatus,
  filterVaccinations,
} from "../../utils/vaccinationUtils";

const VaccinationTable = ({
  vaccinations = [],
  onOpenViewModal,
  onOpenEditModal,
  onOpenDeleteModal,
  onOpenTimelineModal,
  onFilteredDataChange,
  villagesList = [],
  statusFilter: propStatusFilter,
  onStatusFilterChange,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [internalStatusFilter, setInternalStatusFilter] = useState("all");
  const [villageFilter, setVillageFilter] = useState("all");
  const [vaccineFilter, setVaccineFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState("all");

  const statusFilter = propStatusFilter !== undefined ? propStatusFilter : internalStatusFilter;
  const setStatusFilter = (val) => {
    if (onStatusFilterChange) {
      onStatusFilterChange(val);
    } else {
      setInternalStatusFilter(val);
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Status Badge Renderer
  const renderStatusBadge = (record) => {
    const status = getNormalizedVaccinationStatus(record);
    switch (status) {
      case "Completed":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
            <FiCheckCircle style={{ marginRight: "4px" }} /> Completed
          </span>
        );
      case "Due Today":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#FFF3E0", color: "#E65100" }}>
            <FiClock style={{ marginRight: "4px" }} /> Due Today
          </span>
        );
      case "Overdue":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#FFEBEE", color: "#C62828" }}>
            <FiAlertTriangle style={{ marginRight: "4px" }} /> Overdue / Missed
          </span>
        );
      case "Upcoming":
      default:
        return (
          <span style={{ ...styles.badge, backgroundColor: "#E1F5FE", color: "#0277BD" }}>
            <FiCalendar style={{ marginRight: "4px" }} /> Upcoming
          </span>
        );
    }
  };

  // Unique Vaccine Stages / Doses
  const uniqueStages = useMemo(() => {
    const set = new Set();
    vaccinations.forEach((item) => {
      const stage = item.vaccineStage || item.doseNumber || item.dose;
      if (stage) set.add(stage);
    });
    return Array.from(set);
  }, [vaccinations]);

  // Unique Vaccines
  const uniqueVaccines = useMemo(() => {
    const set = new Set();
    vaccinations.forEach((item) => {
      const name = item.vaccineName || item.vaccine;
      if (name) set.add(name);
    });
    return Array.from(set);
  }, [vaccinations]);

  // Filter & Search Logic
  const filteredData = useMemo(() => {
    return filterVaccinations(
      vaccinations,
      searchQuery,
      statusFilter,
      villageFilter,
      vaccineFilter,
      stageFilter
    );
  }, [vaccinations, searchQuery, statusFilter, villageFilter, vaccineFilter, stageFilter]);

  // Notify Parent Component of Filtered Data for PDF/Excel Exports
  useEffect(() => {
    if (onFilteredDataChange) {
      onFilteredDataChange(filteredData);
    }
  }, [filteredData, onFilteredDataChange]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, safePage, itemsPerPage]);

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setVillageFilter("all");
    setVaccineFilter("all");
    setStageFilter("all");
    setCurrentPage(1);
  };

  return (
    <Card style={styles.tableCard}>
      {/* Header & Dynamic Record Counter */}
      <div style={styles.tableHeaderRow}>
        <h3 style={styles.tableTitle}>📋 Child Immunization Registry Records</h3>
        <span style={styles.recordCounterBadge}>
          Showing <strong>{filteredData.length}</strong> of <strong>{vaccinations.length}</strong> Records
        </span>
      </div>

      {/* Controls Header */}
      <div style={styles.controlsRow}>
        <div style={styles.searchBox}>
          <Input
            placeholder="Search Child Name, Child ID, Mother Name, Village, Vaccination ID, Vaccine..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            icon={<FiSearch />}
          />
        </div>

        <div style={styles.filterGroup}>
          <div style={styles.selectWrapper}>
            <FiFilter style={styles.filterIcon} />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectWithIcon}
            >
              <option value="all">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Due Today">Due Today</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Overdue">Overdue / Missed</option>
            </select>
          </div>

          <div style={styles.selectWrapper}>
            <FiMapPin style={styles.filterIcon} />
            <select
              value={villageFilter}
              onChange={(e) => {
                setVillageFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectWithIcon}
            >
              <option value="all">All Villages</option>
              {villagesList.map((v, i) => (
                <option key={i} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.selectWrapper}>
            <select
              value={vaccineFilter}
              onChange={(e) => {
                setVaccineFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectNoIcon}
            >
              <option value="all">All Vaccines</option>
              {uniqueVaccines.map((v, i) => (
                <option key={i} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.selectWrapper}>
            <select
              value={stageFilter}
              onChange={(e) => {
                setStageFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.selectNoIcon}
            >
              <option value="all">All Vaccine Stages</option>
              {uniqueStages.map((st, i) => (
                <option key={i} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {(searchQuery ||
            statusFilter !== "all" ||
            villageFilter !== "all" ||
            vaccineFilter !== "all" ||
            stageFilter !== "all") && (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              <FiRefreshCw style={{ marginRight: "4px" }} /> Reset Filters
            </Button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <Table>
        <thead>
          <tr>
            <th>Vaccination ID</th>
            <th>Child Name</th>
            <th>Mother Name</th>
            <th>Village</th>
            <th>Vaccine Stage</th>
            <th>Vaccine Name</th>
            <th>Vaccination Date</th>
            <th>Due Date</th>
            <th>Status</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.length > 0 ? (
            paginatedData.map((row) => {
              const vaxId = row.vaccinationId || row.id || (row._id && row._id.substring(0, 8)) || "VAC-1001";
              const childName = row.childName || row.patientName || "Unnamed Child";
              const motherName = row.motherName || row.parentName || "N/A";
              const village = row.village || "N/A";
              const vaccineStage = row.vaccineStage || row.doseNumber || row.dose || "Dose 1";
              const vaccineName = row.vaccineName || row.vaccine || "N/A";
              const vaxDate = row.vaccinationDate || row.administeredDate || "Pending";
              const dueDate = row.dueDate || row.scheduledDate || "N/A";

              return (
                <tr key={row._id || row.id || vaxId}>
                  <td>
                    <span style={styles.idCode}>{vaxId}</span>
                  </td>
                  <td>
                    <div style={styles.childNameCell}>
                      <span style={styles.childNameText}>{childName}</span>
                      <span style={styles.parentText}>ID: {row.childId || row.patientId || "N/A"}</span>
                    </div>
                  </td>
                  <td>{motherName}</td>
                  <td>
                    <span style={styles.villageBadge}>
                      <FiMapPin style={{ marginRight: "4px" }} />
                      {village}
                    </span>
                  </td>
                  <td>
                    <span style={styles.doseTag}>{vaccineStage}</span>
                  </td>
                  <td>
                    <span style={styles.vaccineName}>{vaccineName}</span>
                  </td>
                  <td>{vaxDate}</td>
                  <td>{dueDate}</td>
                  <td>{renderStatusBadge(row)}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={styles.actionsRow}>
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<FiEye />}
                        onClick={() => onOpenViewModal && onOpenViewModal(row)}
                        title="View Vaccination Profile"
                        style={{ padding: "6px 8px", borderColor: "#00838F", color: "#00838F" }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<FiActivity />}
                        onClick={() => onOpenTimelineModal && onOpenTimelineModal(row)}
                        title="View UIP Timeline"
                        style={{ padding: "6px 8px", fontSize: "12px" }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<FiEdit />}
                        onClick={() => onOpenEditModal && onOpenEditModal(row)}
                        title="Edit Vaccination Record"
                        style={{ padding: "6px 8px", borderColor: "#1976D2", color: "#1976D2" }}
                      />
                      <Button
                        variant="danger"
                        size="sm"
                        icon={<FiTrash2 />}
                        onClick={() => onOpenDeleteModal && onOpenDeleteModal(row)}
                        title="Delete Record"
                        style={{ padding: "6px 8px" }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="10" style={{ textAlign: "center", padding: "40px" }}>
                <div style={styles.noResults}>
                  <p style={{ margin: "0 0 8px 0", fontWeight: "700", color: "#546E7A" }}>
                    {vaccinations.length === 0
                      ? "No vaccination records available."
                      : "No records found matching query."}
                  </p>
                  {vaccinations.length > 0 && (
                    <Button variant="outline" size="sm" onClick={resetFilters}>
                      Clear All Filters
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div style={styles.paginationRow}>
          <span style={styles.pageInfo}>
            Showing page {safePage} of {totalPages} ({filteredData.length} records)
          </span>
          <div style={styles.paginationButtons}>
            <Button
              variant="outline"
              size="sm"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

const styles = {
  tableCard: {
    padding: "20px",
    marginBottom: "24px",
  },
  tableHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "1px solid #ECEFF1",
    flexWrap: "wrap",
    gap: "10px",
  },
  tableTitle: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  recordCounterBadge: {
    fontSize: "13px",
    color: "#1565C0",
    backgroundColor: "#E3F2FD",
    padding: "6px 14px",
    borderRadius: "20px",
    fontWeight: "600",
    border: "1px solid #BBDEFB",
  },
  controlsRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "20px",
  },
  searchBox: {
    width: "320px",
    maxWidth: "100%",
  },
  filterGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  selectWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  filterIcon: {
    position: "absolute",
    left: "12px",
    color: "#78909C",
    fontSize: "14px",
    pointerEvents: "none",
  },
  selectWithIcon: {
    padding: "10px 12px 10px 34px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    fontSize: "13px",
    color: "#37474F",
    outline: "none",
    cursor: "pointer",
    fontWeight: "600",
  },
  selectNoIcon: {
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    fontSize: "13px",
    color: "#37474F",
    outline: "none",
    cursor: "pointer",
    fontWeight: "600",
  },
  childNameCell: {
    display: "flex",
    flexDirection: "column",
  },
  childNameText: {
    fontWeight: "700",
    color: "#0D47A1",
    fontSize: "14px",
  },
  parentText: {
    fontSize: "11px",
    color: "#78909C",
  },
  idCode: {
    fontSize: "12px",
    fontWeight: "700",
    fontFamily: "monospace",
    backgroundColor: "#ECEFF1",
    padding: "2px 6px",
    borderRadius: "4px",
    color: "#37474F",
  },
  villageBadge: {
    display: "inline-flex",
    alignItems: "center",
    fontSize: "12px",
    color: "#455A64",
    backgroundColor: "#F1F8E9",
    padding: "4px 8px",
    borderRadius: "6px",
  },
  vaccineName: {
    fontWeight: "700",
    color: "#1976D2",
  },
  doseTag: {
    fontSize: "11px",
    fontWeight: "700",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
  },
  actionsRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "6px",
  },
  noResults: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  paginationRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "16px",
    borderTop: "1px solid #ECEFF1",
    marginTop: "16px",
  },
  pageInfo: {
    fontSize: "13px",
    color: "#78909C",
    fontWeight: "600",
  },
  paginationButtons: {
    display: "flex",
    gap: "8px",
  },
};

export default VaccinationTable;
