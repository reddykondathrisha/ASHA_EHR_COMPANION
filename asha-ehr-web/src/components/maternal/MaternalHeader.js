import React from "react";
import {
  FiPlus,
  FiSearch,
  FiFilter,
  FiAlertTriangle,
  FiMapPin,
  FiCalendar,
  FiCheckSquare,
} from "react-icons/fi";

const MaternalHeader = ({
  workerId,
  searchQuery,
  setSearchQuery,
  selectedRisk,
  setSelectedRisk,
  selectedVillage,
  setSelectedVillage,
  selectedAncFilter,
  setSelectedAncFilter,
  dateFilter,
  setDateFilter,
  villagesList = [],
  onOpenAddModal,
  onResetFilters,
}) => {
  const isFiltered =
    searchQuery ||
    selectedRisk !== "all" ||
    selectedVillage !== "all" ||
    selectedAncFilter !== "all" ||
    dateFilter !== "all";

  return (
    <div style={styles.container} className="no-print">
      {/* Top Banner Row */}
      <div style={styles.topRow}>
        <div style={styles.titleSection}>
          <div style={styles.iconAvatar}>🤰</div>
          <div>
            <h1 style={styles.mainTitle}>Maternal Health Management</h1>
            <p style={styles.subtitle}>
              ASHA EHR Companion • Worker ID:{" "}
              <span style={styles.workerBadge}>{workerId || "ASH-1001"}</span> •{" "}
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* Primary Action Button */}
        <button style={styles.addBtn} onClick={onOpenAddModal}>
          <FiPlus style={{ marginRight: 8, fontSize: 18 }} /> Add Maternal Record
        </button>
      </div>

      {/* Search & Filter Toolbar Card */}
      <div style={styles.filterCard}>
        <div style={styles.filterHeader}>
          <div style={styles.filterTitle}>
            <FiFilter style={{ marginRight: 6, color: "#1976D2" }} /> Search & Filter Pregnancy Records
          </div>
          {isFiltered && (
            <button style={styles.resetBtn} onClick={onResetFilters}>
              Reset Filters
            </button>
          )}
        </div>

        <div style={styles.filterGrid}>
          {/* Search Box */}
          <div style={styles.searchBox}>
            <FiSearch style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search Mother Name, Village, ID, Mobile, Blood Group..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
            {searchQuery && (
              <span style={styles.clearSearch} onClick={() => setSearchQuery("")}>
                ✕
              </span>
            )}
          </div>

          {/* Risk Level Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>
              <FiAlertTriangle style={styles.labelIcon} /> Risk Level:
            </label>
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Risk Levels</option>
              <option value="high">High Risk Only</option>
              <option value="normal">Normal / Low Risk</option>
            </select>
          </div>

          {/* Village Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>
              <FiMapPin style={styles.labelIcon} /> Village:
            </label>
            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Villages</option>
              {villagesList.map((v, i) => (
                <option key={i} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          {/* ANC Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>
              <FiCheckSquare style={styles.labelIcon} /> ANC Stage:
            </label>
            <select
              value={selectedAncFilter}
              onChange={(e) => setSelectedAncFilter(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All ANC Visits</option>
              <option value="anc1">ANC 1 (1-12 Wks)</option>
              <option value="anc2">ANC 2 (13-24 Wks)</option>
              <option value="anc3">ANC 3 (25-32 Wks)</option>
              <option value="anc4">ANC 4 (33-40 Wks)</option>
            </select>
          </div>

          {/* Date Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>
              <FiCalendar style={styles.labelIcon} /> Registered:
            </label>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "24px",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "20px",
  },
  titleSection: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconAvatar: {
    fontSize: "36px",
    background: "#FCE4EC",
    width: "60px",
    height: "60px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(194, 24, 91, 0.12)",
  },
  mainTitle: {
    color: "#0D47A1",
    margin: 0,
    fontSize: "28px",
    fontWeight: "700",
    letterSpacing: "-0.5px",
  },
  subtitle: {
    color: "#546E7A",
    margin: "4px 0 0 0",
    fontSize: "14px",
  },
  workerBadge: {
    background: "#1976D2",
    color: "#FFF",
    padding: "2px 8px",
    borderRadius: "6px",
    fontWeight: "600",
    fontSize: "12px",
  },
  addBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 22px",
    backgroundColor: "#C2185B",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: "700",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 4px 14px rgba(194, 24, 91, 0.3)",
    transition: "all 0.2s ease",
  },
  filterCard: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "18px 22px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
  },
  filterHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  filterTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    display: "flex",
    alignItems: "center",
  },
  resetBtn: {
    background: "transparent",
    border: "none",
    color: "#D32F2F",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    textDecoration: "underline",
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
    alignItems: "center",
  },
  searchBox: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute",
    left: "12px",
    color: "#90A4AE",
    fontSize: "16px",
  },
  clearSearch: {
    position: "absolute",
    right: "12px",
    color: "#90A4AE",
    fontSize: "14px",
    cursor: "pointer",
  },
  searchInput: {
    width: "100%",
    padding: "9px 32px 9px 36px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    outline: "none",
    backgroundColor: "#FAFAFA",
  },
  filterGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#455A64",
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
  labelIcon: {
    marginRight: "4px",
    color: "#1976D2",
  },
  selectInput: {
    width: "100%",
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    color: "#263238",
    outline: "none",
    cursor: "pointer",
  },
};

export default MaternalHeader;
