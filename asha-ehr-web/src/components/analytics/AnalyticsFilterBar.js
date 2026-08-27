import React from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import { FiFilter, FiRefreshCw } from "react-icons/fi";

const AnalyticsFilterBar = ({
  filters,
  setFilters,
  onResetFilters,
  villagesList = ["Sakibanda", "Rampur", "Navgaon", "Prempur"],
}) => {
  return (
    <Card style={styles.filterCard} className="no-print">
      <div style={styles.headerRow}>
        <div style={styles.titleGroup}>
          <FiFilter style={{ color: "#1976D2", fontSize: "18px" }} />
          <h3 style={styles.title}>Interactive Population & Clinical Analytics Filters</h3>
        </div>
        <Button variant="outline" size="sm" icon={<FiRefreshCw />} onClick={onResetFilters}>
          Reset All Filters
        </Button>
      </div>

      <div style={styles.gridRow}>
        {/* District Filter */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>District</label>
          <select
            style={styles.select}
            value={filters.district}
            onChange={(e) => setFilters({ ...filters, district: e.target.value })}
          >
            <option value="all">All Districts (Nalgonda)</option>
            <option value="Nalgonda">Nalgonda Sector 1</option>
            <option value="Suryapet">Suryapet Sub-Center</option>
          </select>
        </div>

        {/* Village Filter */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Village</label>
          <select
            style={styles.select}
            value={filters.village}
            onChange={(e) => setFilters({ ...filters, village: e.target.value })}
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
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Gender Cohort</label>
          <select
            style={styles.select}
            value={filters.gender}
            onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
          >
            <option value="all">All Genders</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
          </select>
        </div>

        {/* Pregnancy Status */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Maternal Status</label>
          <select
            style={styles.select}
            value={filters.pregnancyStatus}
            onChange={(e) => setFilters({ ...filters, pregnancyStatus: e.target.value })}
          >
            <option value="all">All Statuses</option>
            <option value="pregnant">Pregnant (Active ANC)</option>
            <option value="non-pregnant">Non-Pregnant</option>
          </select>
        </div>

        {/* Risk Level Filter */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Risk Stratification</label>
          <select
            style={styles.select}
            value={filters.riskLevel}
            onChange={(e) => setFilters({ ...filters, riskLevel: e.target.value })}
          >
            <option value="all">All Risk Levels</option>
            <option value="High">High Risk (Red)</option>
            <option value="Moderate">Moderate Risk (Orange)</option>
            <option value="Low">Low Risk (Green)</option>
          </select>
        </div>

        {/* Date Range */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Time Frame</label>
          <select
            style={styles.select}
            value={filters.dateRange}
            onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
          >
            <option value="all">All Time History</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 3 Months</option>
            <option value="1year">Current Year (2026)</option>
          </select>
        </div>
      </div>
    </Card>
  );
};

const styles = {
  filterCard: {
    padding: "16px 20px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
    paddingBottom: "10px",
    borderBottom: "1px solid #ECEFF1",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  title: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  gridRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  label: {
    fontSize: "11.5px",
    fontWeight: "700",
    color: "#546E7A",
  },
  select: {
    padding: "8px 10px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#F4F8FC",
    fontSize: "13px",
    color: "#37474F",
    outline: "none",
    fontWeight: "600",
  },
};

export default AnalyticsFilterBar;
