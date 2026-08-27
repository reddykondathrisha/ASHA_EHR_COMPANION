import React from "react";
import {
  FiSearch,
  FiFilter,
  FiMapPin,
  FiUser,
  FiCalendar,
  FiActivity,
  FiCheckCircle,
  FiList,
  FiGrid,
} from "react-icons/fi";

const ChildFilterBar = ({
  searchQuery,
  setSearchQuery,
  selectedVillage,
  setSelectedVillage,
  selectedGender,
  setSelectedGender,
  selectedAgeGroup,
  setSelectedAgeGroup,
  selectedVaccineStatus,
  setSelectedVaccineStatus,
  selectedNutritionStatus,
  setSelectedNutritionStatus,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  villagesList = [],
  onResetFilters,
}) => {
  const isFiltered =
    searchQuery ||
    selectedVillage !== "all" ||
    selectedGender !== "all" ||
    selectedAgeGroup !== "all" ||
    selectedVaccineStatus !== "all" ||
    selectedNutritionStatus !== "all" ||
    sortBy !== "newest";

  return (
    <div style={styles.filterCard} className="no-print">
      <div style={styles.filterHeader}>
        <div style={styles.filterTitle}>
          <FiFilter style={{ marginRight: 8, color: "#1976D2", fontSize: 18 }} />
          Search & Filter Pediatric Health Records
        </div>

        <div style={styles.headerActions}>
          {isFiltered && (
            <button style={styles.resetBtn} onClick={onResetFilters}>
              Reset Filters
            </button>
          )}

          <div style={styles.viewToggleGroup}>
            <button
              style={{
                ...styles.toggleBtn,
                backgroundColor: viewMode === "table" ? "#1976D2" : "#F4F8FC",
                color: viewMode === "table" ? "#FFFFFF" : "#546E7A",
              }}
              onClick={() => setViewMode("table")}
              title="Table View"
            >
              <FiList style={{ fontSize: 16 }} />
            </button>
            <button
              style={{
                ...styles.toggleBtn,
                backgroundColor: viewMode === "grid" ? "#1976D2" : "#F4F8FC",
                color: viewMode === "grid" ? "#FFFFFF" : "#546E7A",
              }}
              onClick={() => setViewMode("grid")}
              title="Card Grid View"
            >
              <FiGrid style={{ fontSize: 16 }} />
            </button>
          </div>
        </div>
      </div>

      <div style={styles.filterGrid}>
        {/* Search Input */}
        <div style={styles.searchBox}>
          <FiSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search Child Name, Mother Name, Village..."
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

        {/* Gender Filter */}
        <div style={styles.filterGroup}>
          <label style={styles.label}>
            <FiUser style={styles.labelIcon} /> Gender:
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

        {/* Age Group Filter */}
        <div style={styles.filterGroup}>
          <label style={styles.label}>
            <FiCalendar style={styles.labelIcon} /> Age Group:
          </label>
          <select
            value={selectedAgeGroup}
            onChange={(e) => setSelectedAgeGroup(e.target.value)}
            style={styles.selectInput}
          >
            <option value="all">All Ages</option>
            <option value="0-1">Newborn (0-1 Months)</option>
            <option value="1-12">Infants (1-12 Months)</option>
            <option value="13-36">Toddlers (1-3 Years)</option>
            <option value="37-60">Preschool (3-5 Years)</option>
            <option value="60+">5+ Years</option>
          </select>
        </div>

        {/* Vaccination Status Filter */}
        <div style={styles.filterGroup}>
          <label style={styles.label}>
            <FiCheckCircle style={styles.labelIcon} /> Vaccination:
          </label>
          <select
            value={selectedVaccineStatus}
            onChange={(e) => setSelectedVaccineStatus(e.target.value)}
            style={styles.selectInput}
          >
            <option value="all">All Vaccination Status</option>
            <option value="Completed">Completed 🟢</option>
            <option value="Pending">Pending / Due ⏳</option>
          </select>
        </div>

        {/* Nutrition Status Filter */}
        <div style={styles.filterGroup}>
          <label style={styles.label}>
            <FiActivity style={styles.labelIcon} /> Nutrition:
          </label>
          <select
            value={selectedNutritionStatus}
            onChange={(e) => setSelectedNutritionStatus(e.target.value)}
            style={styles.selectInput}
          >
            <option value="all">All Nutrition Status</option>
            <option value="Normal">Normal / Healthy 🟢</option>
            <option value="Moderate">Moderate Underweight 🟠</option>
            <option value="Severe">Severe Malnutrition 🔴</option>
          </select>
        </div>

        {/* Sort Dropdown */}
        <div style={styles.filterGroup}>
          <label style={styles.label}>Sort By:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={styles.selectInput}
          >
            <option value="newest">Recently Registered</option>
            <option value="name_asc">Child Name (A-Z)</option>
            <option value="age_asc">Age (Youngest First)</option>
            <option value="age_desc">Age (Oldest First)</option>
            <option value="weight_asc">Weight (Lowest First)</option>
          </select>
        </div>
      </div>
    </div>
  );
};

const styles = {
  filterCard: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "18px 22px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    marginBottom: "20px",
  },
  filterHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "12px",
  },
  filterTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    display: "flex",
    alignItems: "center",
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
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
  viewToggleGroup: {
    display: "flex",
    backgroundColor: "#F4F8FC",
    borderRadius: "8px",
    padding: "3px",
    border: "1px solid #CFD8DC",
  },
  toggleBtn: {
    border: "none",
    borderRadius: "6px",
    padding: "6px 10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease",
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "14px",
    alignItems: "center",
  },
  searchBox: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gridColumn: "span 2",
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

export default ChildFilterBar;
