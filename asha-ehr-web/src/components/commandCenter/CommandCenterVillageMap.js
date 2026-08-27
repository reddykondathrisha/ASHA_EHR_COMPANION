import React, { useState } from "react";
import Card from "../ui/Card";
import Table from "../ui/Table";
import { FiMapPin, FiHeart, FiSmile, FiShield, FiAlertTriangle, FiSearch } from "react-icons/fi";

const CommandCenterVillageMap = ({ villageStats = [] }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStats = villageStats.filter((v) =>
    (v.village || "").toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <Card style={styles.card}>
      <div style={styles.header}>
        <div style={styles.titleGroup}>
          <FiMapPin style={{ fontSize: "18px", color: "#1976D2" }} />
          <div>
            <h3 style={styles.title}>Sub-Center Village Geographic Overview & Roster</h3>
            <p style={styles.sub}>Population density, pregnant cohort, pediatric roster & high-risk count per village</p>
          </div>
        </div>

        <div style={styles.searchWrapper}>
          <FiSearch style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search village name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      <Table>
        <thead>
          <tr>
            <th>Village Name</th>
            <th>Total Patients</th>
            <th>Pregnant Women</th>
            <th>Children (0-5 Yrs)</th>
            <th>High Risk Cases</th>
            <th>Vaccination Due</th>
          </tr>
        </thead>
        <tbody>
          {filteredStats.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: "center", padding: "24px", color: "#78909C" }}>
                {villageStats.length === 0 ? "No village records available." : `No matching village found for "${searchTerm}".`}
              </td>
            </tr>
          ) : (
            filteredStats.map((item, idx) => (
              <tr key={idx}>
                <td>
                  <span style={styles.villageName}>
                    <FiMapPin style={{ marginRight: "4px", color: "#1976D2" }} /> {item.village}
                  </span>
                </td>
                <td><strong>{item.patients ?? 0}</strong> Patients</td>
                <td>
                  <span style={styles.ancTag}>
                    <FiHeart style={{ marginRight: "3px" }} /> {item.pregnant ?? 0} ANC
                  </span>
                </td>
                <td>
                  <span style={styles.pediatricTag}>
                    <FiSmile style={{ marginRight: "3px" }} /> {item.children ?? 0} Kids
                  </span>
                </td>
                <td>
                  <span style={{ ...styles.riskBadge, backgroundColor: (item.highRisk || 0) > 0 ? "#FFEBEE" : "#E8F5E9", color: (item.highRisk || 0) > 0 ? "#C62828" : "#2E7D32" }}>
                    <FiAlertTriangle style={{ marginRight: "3px" }} /> {item.highRisk ?? 0} High Risk
                  </span>
                </td>
                <td>
                  <span style={{ ...styles.vaxBadge, backgroundColor: (item.vaxDue || 0) > 0 ? "#FFF3E0" : "#E8F5E9", color: (item.vaxDue || 0) > 0 ? "#E65100" : "#2E7D32" }}>
                    <FiShield style={{ marginRight: "3px" }} /> {item.vaxDue ?? 0} Due
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </Card>
  );
};

const styles = {
  card: {
    padding: "20px",
    marginBottom: "24px",
    backgroundColor: "#FFFFFF",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "1px solid #ECEFF1",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  title: {
    fontSize: "15.5px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  sub: {
    fontSize: "11.5px",
    color: "#78909C",
    margin: 0,
  },
  villageName: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
    display: "inline-flex",
    alignItems: "center",
  },
  ancTag: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#E91E63",
    backgroundColor: "#FCE4EC",
    padding: "3px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
  },
  pediatricTag: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#2E7D32",
    backgroundColor: "#E8F5E9",
    padding: "3px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
  },
  riskBadge: {
    fontSize: "12px",
    fontWeight: "700",
    padding: "3px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
  },
  vaxBadge: {
    fontSize: "12px",
    fontWeight: "700",
    padding: "3px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
  },
  searchWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute",
    left: "10px",
    color: "#78909C",
    fontSize: "14px",
  },
  searchInput: {
    padding: "6px 12px 6px 30px",
    fontSize: "12.5px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    outline: "none",
    width: "180px",
  },
};

export default CommandCenterVillageMap;
