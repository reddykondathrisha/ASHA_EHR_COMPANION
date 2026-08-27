import React from "react";
import {
  FaHeartbeat,
  FaThermometerHalf,
  FaTint,
  FaWeight,
  FaLungs,
  FaExclamationTriangle,
  FaCheckCircle
} from "react-icons/fa";

const HealthVitalsCard = ({ formData, handleChange }) => {
  // Helper functions for real-time vitals status
  const getTempWarning = () => {
    if (!formData.temperature) return null;
    const temp = parseFloat(formData.temperature);
    if (isNaN(temp)) return null;
    if (temp > 50 && temp >= 100.4) {
      return { type: "high", text: "Fever Detected (>100.4°F)" };
    }
    if (temp <= 50 && temp >= 38) {
      return { type: "high", text: "Fever Detected (>38°C)" };
    }
    return { type: "normal", text: "Normal Temperature" };
  };

  const getSpO2Warning = () => {
    if (!formData.oxygenLevel) return null;
    const o2 = parseFloat(formData.oxygenLevel);
    if (isNaN(o2)) return null;
    if (o2 < 95) {
      return { type: "critical", text: "Low SpO2 (<95%) - High Priority" };
    }
    return { type: "normal", text: "Optimal Oxygen" };
  };

  const getBPWarning = () => {
    if (!formData.bloodPressure) return null;
    const parts = formData.bloodPressure.split("/");
    if (parts.length === 2) {
      const sys = parseInt(parts[0]);
      const dia = parseInt(parts[1]);
      if (sys >= 140 || dia >= 90) {
        return { type: "high", text: "Elevated BP (Hypertension)" };
      }
      if (sys < 90 || dia < 60) {
        return { type: "warning", text: "Low BP (Hypotension)" };
      }
      return { type: "normal", text: "Normal Blood Pressure" };
    }
    return null;
  };

  const tempAlert = getTempWarning();
  const spo2Alert = getSpO2Warning();
  const bpAlert = getBPWarning();

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.headerTitleGroup}>
          <div style={styles.headerIcon}>
            <FaHeartbeat size={20} color="#D32F2F" />
          </div>
          <div>
            <h3 style={styles.title}>Health Vitals & Diagnostic Biomarkers</h3>
            <p style={styles.headerSubtitle}>Measure and record patient vital signs prior to tele-consultation</p>
          </div>
        </div>
      </div>

      <div style={styles.grid}>
        {/* Temperature */}
        <div style={styles.vitalField}>
          <div style={styles.vitalLabelRow}>
            <label style={styles.label}>
              <FaThermometerHalf color="#E65100" style={{ marginRight: "6px" }} />
              Body Temperature
            </label>
            <span style={styles.unitBadge}>°F / °C</span>
          </div>
          <input
            type="text"
            name="temperature"
            placeholder="e.g. 98.6"
            value={formData.temperature}
            onChange={handleChange}
            style={styles.input}
          />
          {tempAlert && (
            <span
              style={{
                ...styles.alertBadge,
                backgroundColor: tempAlert.type === "high" ? "#FFEBEE" : "#E8F5E9",
                color: tempAlert.type === "high" ? "#C62828" : "#2E7D32"
              }}
            >
              {tempAlert.type === "high" ? (
                <FaExclamationTriangle size={10} style={{ marginRight: "4px" }} />
              ) : (
                <FaCheckCircle size={10} style={{ marginRight: "4px" }} />
              )}
              {tempAlert.text}
            </span>
          )}
        </div>

        {/* Blood Pressure */}
        <div style={styles.vitalField}>
          <div style={styles.vitalLabelRow}>
            <label style={styles.label}>
              <FaHeartbeat color="#C62828" style={{ marginRight: "6px" }} />
              Blood Pressure
            </label>
            <span style={styles.unitBadge}>mmHg</span>
          </div>
          <input
            type="text"
            name="bloodPressure"
            placeholder="e.g. 120/80"
            value={formData.bloodPressure}
            onChange={handleChange}
            style={styles.input}
          />
          {bpAlert && (
            <span
              style={{
                ...styles.alertBadge,
                backgroundColor: bpAlert.type === "normal" ? "#E8F5E9" : "#FFEBEE",
                color: bpAlert.type === "normal" ? "#2E7D32" : "#C62828"
              }}
            >
              {bpAlert.type === "normal" ? (
                <FaCheckCircle size={10} style={{ marginRight: "4px" }} />
              ) : (
                <FaExclamationTriangle size={10} style={{ marginRight: "4px" }} />
              )}
              {bpAlert.text}
            </span>
          )}
        </div>

        {/* Pulse Rate */}
        <div style={styles.vitalField}>
          <div style={styles.vitalLabelRow}>
            <label style={styles.label}>
              <FaHeartbeat color="#D81B60" style={{ marginRight: "6px" }} />
              Pulse Rate
            </label>
            <span style={styles.unitBadge}>bpm</span>
          </div>
          <input
            type="number"
            name="pulseRate"
            placeholder="e.g. 72"
            value={formData.pulseRate}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        {/* Oxygen Level */}
        <div style={styles.vitalField}>
          <div style={styles.vitalLabelRow}>
            <label style={styles.label}>
              <FaLungs color="#0288D1" style={{ marginRight: "6px" }} />
              Oxygen Level (SpO2)
            </label>
            <span style={styles.unitBadge}>%</span>
          </div>
          <input
            type="number"
            name="oxygenLevel"
            placeholder="e.g. 98"
            value={formData.oxygenLevel}
            onChange={handleChange}
            style={styles.input}
          />
          {spo2Alert && (
            <span
              style={{
                ...styles.alertBadge,
                backgroundColor: spo2Alert.type === "critical" ? "#FFEBEE" : "#E8F5E9",
                color: spo2Alert.type === "critical" ? "#C62828" : "#2E7D32"
              }}
            >
              {spo2Alert.type === "critical" ? (
                <FaExclamationTriangle size={10} style={{ marginRight: "4px" }} />
              ) : (
                <FaCheckCircle size={10} style={{ marginRight: "4px" }} />
              )}
              {spo2Alert.text}
            </span>
          )}
        </div>

        {/* Weight */}
        <div style={styles.vitalField}>
          <div style={styles.vitalLabelRow}>
            <label style={styles.label}>
              <FaWeight color="#5E35B1" style={{ marginRight: "6px" }} />
              Body Weight
            </label>
            <span style={styles.unitBadge}>kg</span>
          </div>
          <input
            type="number"
            name="weight"
            placeholder="e.g. 62"
            value={formData.weight}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        {/* Blood Sugar */}
        <div style={styles.vitalField}>
          <div style={styles.vitalLabelRow}>
            <label style={styles.label}>
              <FaTint color="#8E24AA" style={{ marginRight: "6px" }} />
              Blood Sugar
            </label>
            <span style={styles.unitBadge}>mg/dL</span>
          </div>
          <input
            type="number"
            name="bloodSugar"
            placeholder="e.g. 110"
            value={formData.bloodSugar}
            onChange={handleChange}
            style={styles.input}
          />
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "24px",
    border: "1px solid #E3EBEF",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
    marginBottom: "24px"
  },
  header: {
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "1px solid #F0F4F8"
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px"
  },
  headerIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    backgroundColor: "#FFEBEE",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "2px"
  },
  title: {
    fontSize: "17px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0
  },
  headerSubtitle: {
    fontSize: "12.5px",
    color: "#64748B",
    margin: "3px 0 0 0"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "18px"
  },
  vitalField: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    backgroundColor: "#FAFCFE",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #E2E8F0"
  },
  vitalLabelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  label: {
    fontSize: "12.5px",
    fontWeight: "600",
    color: "#334155",
    display: "flex",
    alignItems: "center"
  },
  unitBadge: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#64748B",
    backgroundColor: "#EDF2F7",
    padding: "2px 6px",
    borderRadius: "4px"
  },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1.5px solid #CBD5E1",
    fontSize: "14px",
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box"
  },
  alertBadge: {
    fontSize: "11px",
    fontWeight: "700",
    padding: "4px 8px",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
    marginTop: "2px"
  }
};

export default HealthVitalsCard;
