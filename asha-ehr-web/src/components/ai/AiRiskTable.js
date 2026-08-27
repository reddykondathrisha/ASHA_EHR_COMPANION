import React, { useState, useMemo, useEffect } from "react";
import Card from "../ui/Card";
import Table from "../ui/Table";
import Button from "../ui/Button";
import Input from "../ui/Input";
import {
  FiSearch,
  FiFilter,
  FiTrash2,
  FiMapPin,
  FiRefreshCw,
  FiActivity,
  FiAlertTriangle,
  FiCheckCircle,
  FiEye,
} from "react-icons/fi";
import {
  normalizeRiskLevel,
  getDisplayRiskLevel,
  getPatientType,
  getUniqueAssessments,
  matchesDiseaseFilter,
} from "../../utils/aiRiskHelpers";

const AiRiskTable = ({
  predictions = [],
  onOpenReportModal,
  onOpenDeleteModal,
  villagesList = [],
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [villageFilter, setVillageFilter] = useState("all");
  const [patientTypeFilter, setPatientTypeFilter] = useState("all");
  const [diseaseFilter, setDiseaseFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Deduplicate input predictions
  const uniqueRecords = useMemo(() => {
    return getUniqueAssessments(predictions);
  }, [predictions]);

  // Reset pagination to page 1 whenever any filter/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, riskFilter, villageFilter, patientTypeFilter, diseaseFilter]);

  // Combined Search & Filter Logic operating strictly on uniqueRecords
  const filteredRecords = useMemo(() => {
    return uniqueRecords.filter((item) => {
      const pName = (item.patientName || item.name || "").toLowerCase();
      const pId = (item.patientId || item._id || item.assessmentId || "").toLowerCase();
      const vil = (item.village || "").toLowerCase();
      const cond = (item.possibleCondition || item.assessment?.possibleCondition || "").toLowerCase();
      const rec = (item.recommendation || item.assessment?.recommendation || "").toLowerCase();
      const normLevel = normalizeRiskLevel(item); // "LOW", "MEDIUM", "HIGH"
      const dispLevel = getDisplayRiskLevel(item).toLowerCase(); // "low", "moderate", "high"

      // 1. Search Query Matching (Name, ID, Village, Condition, Risk Level, Recommendation)
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        pName.includes(q) ||
        pId.includes(q) ||
        vil.includes(q) ||
        cond.includes(q) ||
        normLevel.toLowerCase().includes(q) ||
        dispLevel.includes(q) ||
        rec.includes(q);

      // 2. Risk Level Filter
      let matchesRisk = true;
      if (riskFilter !== "all") {
        matchesRisk = normLevel === riskFilter.toUpperCase();
      }

      // 3. Village Filter
      let matchesVillage = true;
      if (villageFilter !== "all") {
        matchesVillage = item.village && item.village.trim().toLowerCase() === villageFilter.trim().toLowerCase();
      }

      // 4. Patient Type Filter
      let matchesPatientType = true;
      if (patientTypeFilter !== "all") {
        const itemType = getPatientType(item);
        matchesPatientType = itemType === patientTypeFilter;
      }

      // 5. Disease Filter using normalized disease risk helper
      let matchesDisease = true;
      if (diseaseFilter !== "all") {
        matchesDisease = matchesDiseaseFilter(item, diseaseFilter);
      }

      return matchesSearch && matchesRisk && matchesVillage && matchesPatientType && matchesDisease;
    });
  }, [uniqueRecords, searchQuery, riskFilter, villageFilter, patientTypeFilter, diseaseFilter]);

  // Pagination Logic operating on filteredRecords
  const totalPages = Math.ceil(filteredRecords.length / rowsPerPage) || 1;
  const safeCurrentPage = Math.max(1, Math.min(currentPage, totalPages));

  const paginatedRecords = useMemo(() => {
    const start = (safeCurrentPage - 1) * rowsPerPage;
    return filteredRecords.slice(start, start + rowsPerPage);
  }, [filteredRecords, safeCurrentPage, rowsPerPage]);

  const resetFilters = () => {
    setSearchQuery("");
    setRiskFilter("all");
    setVillageFilter("all");
    setPatientTypeFilter("all");
    setDiseaseFilter("all");
    setCurrentPage(1);
  };

  const renderLevelBadge = (record) => {
    const level = normalizeRiskLevel(record);
    switch (level) {
      case "HIGH":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#FFEBEE", color: "#C62828" }}>
            <FiAlertTriangle style={{ marginRight: "4px" }} /> High Risk
          </span>
        );
      case "MEDIUM":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#FFF3E0", color: "#E65100" }}>
            <FiActivity style={{ marginRight: "4px" }} /> Moderate Risk
          </span>
        );
      case "LOW":
      default:
        return (
          <span style={{ ...styles.badge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
            <FiCheckCircle style={{ marginRight: "4px" }} /> Low Risk
          </span>
        );
    }
  };

  const isFiltered = searchQuery || riskFilter !== "all" || villageFilter !== "all" || patientTypeFilter !== "all" || diseaseFilter !== "all";

  return (
    <Card style={styles.tableCard}>
      {/* Search & Filter Controls */}
      <div style={styles.controlsRow}>
        <div style={styles.searchBox}>
          <Input
            placeholder="Search Name, Patient ID, Village, Condition..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<FiSearch />}
          />
        </div>

        <div style={styles.filterGroup}>
          {/* Risk Level Filter */}
          <div style={styles.selectWrapper}>
            <FiFilter style={styles.filterIcon} />
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              style={styles.select}
            >
              <option value="all">All Risk Levels</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Village Filter (Generated dynamically) */}
          <div style={styles.selectWrapper}>
            <FiMapPin style={styles.filterIcon} />
            <select
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value)}
              style={styles.select}
            >
              <option value="all">All Villages</option>
              {villagesList.map((v, i) => (
                <option key={i} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          {/* Patient Type Filter */}
          <div style={styles.selectWrapper}>
            <FiFilter style={styles.filterIcon} />
            <select
              value={patientTypeFilter}
              onChange={(e) => setPatientTypeFilter(e.target.value)}
              style={styles.select}
            >
              <option value="all">All Patient Types</option>
              <option value="Maternal Health">Maternal Health</option>
              <option value="Child Health">Child Health</option>
              <option value="General Patient">General Patient</option>
            </select>
          </div>

          {/* Disease Filter */}
          <div style={styles.selectWrapper}>
            <FiFilter style={styles.filterIcon} />
            <select
              value={diseaseFilter}
              onChange={(e) => setDiseaseFilter(e.target.value)}
              style={styles.select}
            >
              <option value="all">All Diseases</option>
              <option value="Hypertension">Hypertension</option>
              <option value="Diabetes">Diabetes</option>
              <option value="Anemia">Anemia</option>
              <option value="Obesity">Obesity</option>
              <option value="Maternal Health">Maternal Health</option>
              <option value="Child Malnutrition">Child Malnutrition</option>
            </select>
          </div>

          {isFiltered && (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              <FiRefreshCw style={{ marginRight: "4px" }} /> Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <Table>
        <thead>
          <tr>
            <th>Patient ID</th>
            <th>Patient Name</th>
            <th>Patient Type</th>
            <th>Village</th>
            <th>Risk Level</th>
            <th>Possible Condition</th>
            <th>Risk Score</th>
            <th>Recommendation</th>
            <th>Assessment Date</th>
            <th style={{ textAlign: "right" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginatedRecords.length > 0 ? (
            paginatedRecords.map((row) => {
              const patientId = row.patientId || row._id || "N/A";
              const patientName = row.patientName || row.name || "Unknown Patient";
              const pType = getPatientType(row);
              const village = row.village || "N/A";
              const condition = row.possibleCondition || row.assessment?.possibleCondition || "Baseline Parameters";
              const score = row.overallScore ?? row.riskScore ?? row.assessment?.overallScore ?? row.assessment?.riskScore ?? 0;
              const recommendation = row.recommendation || row.assessment?.recommendation || "Routine Checkup";
              const dateStr = row.analyzedAt || row.createdAt || row.updatedAt;
              const formattedDate = dateStr ? new Date(dateStr).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Today";

              return (
                <tr key={row._id || row.id || patientId}>
                  <td>
                    <span style={styles.idCode}>{patientId}</span>
                  </td>
                  <td>
                    <span style={styles.patientNameText}>{patientName}</span>
                  </td>
                  <td>
                    <span style={styles.patientTypeBadge}>{pType}</span>
                  </td>
                  <td>
                    <span style={styles.villageBadge}>
                      <FiMapPin style={{ marginRight: "4px" }} />
                      {village}
                    </span>
                  </td>
                  <td>{renderLevelBadge(row)}</td>
                  <td>
                    <span style={styles.conditionText}>{condition}</span>
                  </td>
                  <td>
                    <span style={styles.confidenceBadge}>{score}%</span>
                  </td>
                  <td>
                    <span style={styles.recommendationText}>{recommendation}</span>
                  </td>
                  <td>{formattedDate}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={styles.actionsRow}>
                      <Button
                        variant="primary"
                        size="sm"
                        icon={<FiEye />}
                        onClick={() => onOpenReportModal(row)}
                        title="View AI Report"
                        style={{ padding: "6px 10px", fontSize: "12px" }}
                      >
                        View AI Report
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={<FiTrash2 />}
                        onClick={() => onOpenDeleteModal(row)}
                        title="Delete Assessment"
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
                  {predictions.length === 0 ? (
                    <div>
                      <p style={{ margin: "0 0 6px 0", fontWeight: "700", color: "#37474F", fontSize: "16px" }}>
                        No risk assessments found.
                      </p>
                      <p style={{ margin: 0, color: "#78909C", fontSize: "14px" }}>
                        Run an assessment to populate real risk predictions.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p style={{ margin: "0 0 10px 0", fontWeight: "600", color: "#37474F", fontSize: "14px" }}>
                        No AI risk assessment records match your search or filter criteria.
                      </p>
                      <Button variant="outline" size="sm" onClick={resetFilters}>
                        Clear Filters
                      </Button>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Pagination Footer */}
      <div style={styles.paginationRow}>
        <span style={styles.pageInfo}>
          {filteredRecords.length === 0
            ? "Showing 0 of 0 records"
            : `Showing ${(safeCurrentPage - 1) * rowsPerPage + 1}–${Math.min(safeCurrentPage * rowsPerPage, filteredRecords.length)} of ${filteredRecords.length} records`}
        </span>
        {totalPages > 1 && (
          <div style={styles.paginationButtons}>
            <Button
              variant="outline"
              size="sm"
              disabled={safeCurrentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={safeCurrentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};

const styles = {
  tableCard: {
    padding: "20px",
    marginBottom: "24px",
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
  select: {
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
  patientNameText: {
    fontWeight: "700",
    color: "#0D47A1",
    fontSize: "14px",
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
  patientTypeBadge: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#1565C0",
    backgroundColor: "#E3F2FD",
    padding: "3px 8px",
    borderRadius: "6px",
    display: "inline-block",
  },
  conditionText: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#37474F",
    maxWidth: "180px",
    display: "block",
  },
  confidenceBadge: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#2E7D32",
    backgroundColor: "#E8F5E9",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  recommendationText: {
    fontSize: "11.5px",
    color: "#546E7A",
    maxWidth: "220px",
    display: "block",
    lineHeight: "1.3",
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

export default AiRiskTable;
