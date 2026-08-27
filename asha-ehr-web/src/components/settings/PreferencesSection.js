import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { FiSliders, FiSun, FiGlobe, FiType, FiBell, FiCheck } from "react-icons/fi";

const PreferencesSection = ({ onToast, showToast }) => {
  const notifyToast = showToast || onToast;
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("en");
  const [fontSize, setFontSize] = useState("medium");
  const [highRiskAlerts, setHighRiskAlerts] = useState(true);
  const [immunizationReminders, setImmunizationReminders] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [offlineMode, setOfflineMode] = useState(true);
  const [autoSync, setAutoSync] = useState(true);

  useEffect(() => {
    const fetchPref = async () => {
      try {
        const workerId = localStorage.getItem("workerId") || "";
        const res = await axios.get(`${API_BASE_URL}/api/preferences?worker_id=${workerId}`);
        if (res.data) {
          if (res.data.theme) setTheme(res.data.theme);
          if (res.data.language) setLanguage(res.data.language);
          if (res.data.fontSize) setFontSize(res.data.fontSize);
          setHighRiskAlerts(res.data.highRiskAlerts !== false);
          setImmunizationReminders(res.data.immunizationReminders !== false);
          setSmsAlerts(res.data.smsAlerts !== false);
          setOfflineMode(res.data.offlineMode !== false);
          setAutoSync(res.data.autoSync !== false);
        }
      } catch (err) {
        console.error("Error fetching preferences:", err);
      }
    };
    fetchPref();
  }, []);

  const handleSave = async () => {
    try {
      const workerId = localStorage.getItem("workerId") || "";
      const payload = {
        workerId,
        theme,
        language,
        fontSize,
        highRiskAlerts,
        immunizationReminders,
        smsAlerts,
        offlineMode,
        autoSync,
      };

      await axios.put(`${API_BASE_URL}/api/preferences`, payload);

      localStorage.setItem("appTheme", theme);
      localStorage.setItem("appLanguage", language);
      localStorage.setItem("appFontSize", fontSize);

      if (notifyToast) {
        notifyToast("Application Preferences Saved Successfully to MongoDB!", "success");
      }
    } catch (err) {
      console.error(err);
      if (notifyToast) {
        notifyToast("Failed to save preferences to MongoDB", "error");
      }
    }
  };

  return (
    <div style={styles.card} className="no-print">
      <div style={styles.cardHeader}>
        <div style={styles.titleGroup}>
          <FiSliders style={{ color: "#1976D2", fontSize: 20 }} />
          <h3 style={styles.title}>3. Application Preferences & Localization</h3>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.grid2}>
          {/* Theme Selector */}
          <div style={styles.prefGroup}>
            <label style={styles.label}>
              <FiSun style={{ marginRight: 6, color: "#1976D2" }} /> Visual Theme Mode
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              style={styles.select}
            >
              <option value="light">Light Theme (Clinical Soft Slate)</option>
              <option value="azure">Hospital Azure Healthcare Theme</option>
              <option value="dark">High Contrast Dark Mode (Coming Soon)</option>
            </select>
            <span style={styles.hint}>Tailored for low-glare fieldwork in daylight.</span>
          </div>

          {/* Language Selector */}
          <div style={styles.prefGroup}>
            <label style={styles.label}>
              <FiGlobe style={{ marginRight: 6, color: "#1976D2" }} /> Vernacular Language Interface
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              style={styles.select}
            >
              <option value="en">English (Official)</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
            <span style={styles.hint}>Supports rural vernacular languages.</span>
          </div>

          {/* Font Size Adjustment */}
          <div style={styles.prefGroup}>
            <label style={styles.label}>
              <FiType style={{ marginRight: 6, color: "#1976D2" }} /> Typography Font Size
            </label>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value)}
              style={styles.select}
            >
              <option value="small">Compact (13px)</option>
              <option value="medium">Standard Regular (14px)</option>
              <option value="large">Large Accessibility (16px)</option>
            </select>
            <span style={styles.hint}>Adjust legibility for tablet and mobile screens.</span>
          </div>

          {/* Notification Toggles */}
          <div style={styles.prefGroup}>
            <label style={styles.label}>
              <FiBell style={{ marginRight: 6, color: "#1976D2" }} /> Healthcare Notification Toggles
            </label>
            <div style={styles.toggleList}>
              <label style={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={highRiskAlerts}
                  onChange={(e) => setHighRiskAlerts(e.target.checked)}
                />
                <span>High Risk Pregnancy Critical Alerts</span>
              </label>
              <label style={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={immunizationReminders}
                  onChange={(e) => setImmunizationReminders(e.target.checked)}
                />
                <span>Pediatric Immunization Due Reminders</span>
              </label>
              <label style={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                />
                <span>SMS Notifications to Patient Mothers</span>
              </label>
            </div>
          </div>
        </div>

        <div style={styles.footer}>
          <button style={styles.saveBtn} onClick={handleSave}>
            <FiCheck style={{ marginRight: 6 }} /> Apply & Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.04)",
    border: "1px solid #ECEFF1",
    marginBottom: "24px",
  },
  cardHeader: {
    marginBottom: "20px",
    borderBottom: "1px solid #ECEFF1",
    paddingBottom: "12px",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    fontSize: "17px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  body: {
    display: "flex",
    flexDirection: "column",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "20px",
    marginBottom: "20px",
  },
  prefGroup: {
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#FAFAFA",
    padding: "16px",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
  },
  label: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
    marginBottom: "8px",
    display: "flex",
    alignItems: "center",
  },
  select: {
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FFFFFF",
    outline: "none",
    marginBottom: "6px",
  },
  hint: {
    fontSize: "12px",
    color: "#78909C",
  },
  toggleList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginTop: "4px",
  },
  toggleRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    color: "#37474F",
    fontWeight: "600",
    cursor: "pointer",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
  },
  saveBtn: {
    padding: "10px 22px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default PreferencesSection;
