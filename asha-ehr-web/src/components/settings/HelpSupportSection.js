import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { FiHelpCircle, FiInfo, FiPhoneCall, FiBookOpen, FiCpu } from "react-icons/fi";

const HelpSupportSection = () => {
  const [supportData, setSupportData] = useState(null);
  const [sysInfo, setSysInfo] = useState(null);

  useEffect(() => {
    const fetchInfo = async () => {
      try {
        const [supRes, infoRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/system/support`),
          axios.get(`${API_BASE_URL}/api/system/info`),
        ]);
        setSupportData(supRes.data);
        setSysInfo(infoRes.data);
      } catch (err) {
        console.error("Error loading system & support info:", err);
      }
    };
    fetchInfo();
  }, []);

  return (
    <div style={styles.card} className="no-print">
      <div style={styles.cardHeader}>
        <div style={styles.titleGroup}>
          <FiHelpCircle style={{ color: "#1976D2", fontSize: 20 }} />
          <h3 style={styles.title}>4. Help, Support & System Architecture</h3>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.grid2}>
          {/* About Project Card */}
          <div style={styles.infoBox}>
            <h4 style={styles.boxTitle}>
              <FiInfo style={{ marginRight: 6, color: "#1976D2" }} /> About Platform
            </h4>
            <p style={styles.projectDesc}>
              <strong>ASHA EHR Companion</strong> is an Electronic Health Record System specifically architected for Accredited Social Health Activists (ASHA workers) operating in low-internet and rural healthcare sectors.
            </p>
            <div style={styles.tagGroup}>
              <span style={styles.tag}>National Health Mission Node</span>
              <span style={styles.tag}>Offline-First PWA Sync</span>
            </div>
          </div>

          {/* Contact Administration */}
          <div style={styles.infoBox}>
            <h4 style={styles.boxTitle}>
              <FiPhoneCall style={{ marginRight: 6, color: "#1976D2" }} /> Contact Administration
            </h4>
            <div style={styles.contactItem}>
              <strong>{supportData?.hospitalName || "PHC Medical Support Desk"}:</strong>
              <div>📞 Support Phone: <strong>{supportData?.supportPhone || "Loading..."}</strong></div>
              <div>✉️ Support Email: <strong>{supportData?.supportEmail || "Loading..."}</strong></div>
              <div>🚨 Emergency Contact: <strong>{supportData?.emergencyContact || "108 Emergency Desk"}</strong></div>
            </div>
          </div>

          {/* User Guide & FAQs */}
          <div style={styles.infoBox}>
            <h4 style={styles.boxTitle}>
              <FiBookOpen style={{ marginRight: 6, color: "#1976D2" }} /> ASHA Field Guide & Operations
            </h4>
            <ul style={styles.guideList}>
              <li>Offline Maternal ANC checkup & birth logging</li>
              <li>Pediatric immunization schedules & growth monitoring</li>
              <li>MongoDB sync & HTML5 IndexedDB local storage</li>
            </ul>
          </div>

          {/* System Version & Tech Stack */}
          <div style={styles.infoBox}>
            <h4 style={styles.boxTitle}>
              <FiCpu style={{ marginRight: 6, color: "#1976D2" }} /> Live System Architecture & Status
            </h4>
            <div style={styles.versionDetails}>
              <div><strong>Frontend Version:</strong> {sysInfo?.frontendVersion || "v1.0.0"}</div>
              <div><strong>Backend Version:</strong> {sysInfo?.backendVersion || "FastAPI"}</div>
              <div><strong>Database Engine:</strong> {sysInfo?.database || "MongoDB"}</div>
              <div><strong>Server Status:</strong> {sysInfo?.serverStatus || "🟢 Online"}</div>
              <div><strong>Database Status:</strong> {sysInfo?.mongoDbStatus || "🟢 Connected"}</div>
              {sysInfo?.buildDate && <div><strong>Build Date:</strong> {sysInfo.buildDate}</div>}
            </div>
          </div>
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
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "18px",
  },
  infoBox: {
    backgroundColor: "#FAFAFA",
    borderRadius: "10px",
    padding: "18px",
    border: "1px solid #ECEFF1",
  },
  boxTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: "0 0 10px 0",
    display: "flex",
    alignItems: "center",
  },
  projectDesc: {
    fontSize: "13px",
    color: "#455A64",
    lineHeight: "1.5",
    margin: "0 0 12px 0",
  },
  tagGroup: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  tag: {
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
  },
  contactItem: {
    fontSize: "13px",
    color: "#37474F",
    lineHeight: "1.6",
  },
  guideList: {
    margin: 0,
    paddingLeft: "18px",
    fontSize: "13px",
    color: "#37474F",
    lineHeight: "1.6",
  },
  versionDetails: {
    fontSize: "13px",
    color: "#37474F",
    lineHeight: "1.6",
  },
};

export default HelpSupportSection;
