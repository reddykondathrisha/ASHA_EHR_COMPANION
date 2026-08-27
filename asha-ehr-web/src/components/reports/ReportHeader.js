import React from "react";
import {
  FiRefreshCw,
  FiFileText,
  FiGrid,
  FiPrinter,
  FiSearch,
  FiFilter,
  FiCalendar,
  FiMapPin,
  FiUserCheck,
} from "react-icons/fi";

const ReportHeader = ({
  workerId,
  dateRange,
  setDateRange,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  selectedVillage,
  setSelectedVillage,
  selectedGender,
  setSelectedGender,
  searchQuery,
  setSearchQuery,
  villagesList = [],
  onRefresh,
  onExportPDF,
  onExportExcel,
  onExportCSV,
  onPrint,
  isRefreshing,
}) => {
  return (
    <div style={styles.headerWrapper} className="no-print">
      {/* Top Header Bar */}
      <div style={styles.topRow}>
        <div style={styles.titleSection}>
          <div style={styles.iconBadge}>🏥</div>
          <div>
            <h1 style={styles.mainTitle}>Reports & Analytics</h1>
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

        {/* Top Action Buttons */}
        <div style={styles.actionGroup}>
          <button
            style={{
              ...styles.btn,
              ...styles.btnRefresh,
            }}
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh live data from server"
          >
            <FiRefreshCw
              style={{
                marginRight: 6,
                animation: isRefreshing ? "spin 1s linear infinite" : "none",
              }}
            />
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            style={{ ...styles.btn, ...styles.btnPdf }}
            onClick={onExportPDF}
            title="Export full PDF report"
          >
            <FiFileText style={{ marginRight: 6 }} /> Export PDF
          </button>

          <button
            style={{ ...styles.btn, ...styles.btnExcel }}
            onClick={onExportExcel}
            title="Export Excel workbook with multi-sheets"
          >
            <FiGrid style={{ marginRight: 6 }} /> Export Excel
          </button>

          <button
            style={{ ...styles.btn, ...styles.btnCsv }}
            onClick={onExportCSV}
            title="Export UTF-8 CSV field data register"
          >
            <FiFileText style={{ marginRight: 6 }} /> Export CSV
          </button>

          <button
            style={{ ...styles.btn, ...styles.btnPrint }}
            onClick={onPrint}
            title="Print printable summary"
          >
            <FiPrinter style={{ marginRight: 6 }} /> Print Report
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div style={styles.filterCard}>
        <div style={styles.filterTitleRow}>
          <div style={styles.filterTitle}>
            <FiFilter style={{ marginRight: 6, color: "#1976D2" }} /> Filter & Search Dashboard Data
          </div>
          {(dateRange !== "all" || selectedVillage !== "all" || selectedGender !== "all" || searchQuery) && (
            <button
              style={styles.clearFilterBtn}
              onClick={() => {
                setDateRange("all");
                setStartDate("");
                setEndDate("");
                setSelectedVillage("all");
                setSelectedGender("all");
                setSearchQuery("");
              }}
            >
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
              placeholder="Search by Name, Village, ID, Phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
            {searchQuery && (
              <span
                style={styles.clearSearchIcon}
                onClick={() => setSearchQuery("")}
              >
                ✕
              </span>
            )}
          </div>

          {/* Date Range Dropdown */}
          <div style={styles.filterGroup}>
            <label style={styles.label}>
              <FiCalendar style={styles.labelIcon} /> Date Filter:
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              style={styles.selectInput}
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="thisMonth">This Month</option>
              <option value="custom">Custom Date Range</option>
            </select>
          </div>

          {/* Custom Date Pickers */}
          {dateRange === "custom" && (
            <div style={styles.customDateContainer}>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={styles.dateInput}
              />
              <span style={{ color: "#666" }}>to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={styles.dateInput}
              />
            </div>
          )}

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
        </div>
      </div>
    </div>
  );
};

const styles = {
  headerWrapper: {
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
  iconBadge: {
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
  actionGroup: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px 18px",
    fontSize: "14px",
    fontWeight: "600",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    transition: "all 0.2s ease",
    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
  },
  btnRefresh: {
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    border: "1px solid #1976D2",
  },
  btnPdf: {
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
  },
  btnExcel: {
    backgroundColor: "#2E7D32",
    color: "#FFFFFF",
  },
  btnCsv: {
    backgroundColor: "#F57C00",
    color: "#FFFFFF",
  },
  btnPrint: {
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
  },
  filterCard: {
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "18px 22px",
    boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
    border: "1px solid #E0E0E0",
  },
  filterTitleRow: {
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
  clearFilterBtn: {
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
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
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
  clearSearchIcon: {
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
  customDateContainer: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  dateInput: {
    padding: "8px 10px",
    borderRadius: "6px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    backgroundColor: "#FAFAFA",
  },
};

export default ReportHeader;
