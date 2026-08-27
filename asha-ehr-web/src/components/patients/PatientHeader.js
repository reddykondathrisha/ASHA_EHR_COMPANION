import React from "react";
import {
  FiUserPlus,
  FiSearch,
  FiFilter,
  FiUserCheck,
  FiMapPin,
  FiCalendar,
  FiClock,
} from "react-icons/fi";

const PatientHeader = ({
  workerId,
  searchQuery,
  setSearchQuery,
  selectedGender,
  setSelectedGender,
  selectedVillage,
  setSelectedVillage,
  selectedAgeGroup,
  setSelectedAgeGroup,
  dateFilter,
  setDateFilter,
  villagesList = [],
  onOpenAddModal,
  onResetFilters,
}) => {
  const isFiltered =
    searchQuery ||
    selectedGender !== "all" ||
    selectedVillage !== "all" ||
    selectedAgeGroup !== "all" ||
    dateFilter !== "all";

  return (
    <div style={styles.container} className="no-print">
      {/* Top Banner Row */}
      <div style={styles.topRow}>
        <div style={styles.titleSection}>
          <div style={styles.iconAvatar}>🏥</div>
          <div>
            <h1 style={styles.mainTitle}>Patient Management</h1>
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
          <FiUserPlus style={{ marginRight: 8, fontSize: 18 }} /> Add New Patient
        </button>
      </div>

      {/* Search & Filter Toolbar Card */}
      <div style={styles.filterCard}>
        <div style={styles.filterHeader}>
          <div style={styles.filterTitle}>
            <FiFilter style={{ marginRight: 6, color: "#1976D2" }} /> Search & Filter Patient Records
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
              placeholder="Search by Name, Village, ID, Phone, Symptoms..."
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

          {/* Gender Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>
              <FiUserCheck style={styles.labelIcon} /> Gender:
            </label>
            <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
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

          {/* Age Group Filter */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>
              <FiClock style={styles.labelIcon} /> Age Group:
            </label>
            <select
              value={selectedAgeGroup}
              onChange={(e) => setSelectedAgeGroup(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Ages</option>
              <option value="child">Child (0-12 yrs)</option>
              <option value="youth">Youth (13-25 yrs)</option>
              <option value="adult">Adult (26-59 yrs)</option>
              <option value="senior">Senior (60+ yrs)</option>
            </select>
          </div>

          {/* Registration Date Filter */}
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
    background: "#E3F2FD",
    width: "60px",
    height: "60px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.12)",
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
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: "700",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 4px 14px rgba(25, 118, 210, 0.3)",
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

export default PatientHeader;
