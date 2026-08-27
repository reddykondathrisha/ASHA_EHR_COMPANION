import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { FiShield, FiKey, FiLock, FiLogOut, FiMonitor, FiCheckCircle } from "react-icons/fi";

const SecuritySection = ({
  workerId,
  onOpenChangePassword,
  onOpenLogoutConfirm,
}) => {
  const [sessionData, setSessionData] = useState(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const token = localStorage.getItem("token") || "";
        const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const res = await axios.get(`${API_BASE_URL}/api/security/session`, authConfig);
        setSessionData(res.data);
      } catch (err) {
        console.error("Error fetching session info:", err);
      }
    };
    fetchSession();
  }, []);

  const token = localStorage.getItem("token") || "";
  const tokenFormatted = token
    ? `${token.substring(0, 14)}...${token.substring(token.length - 10)}`
    : "JWT-HS256-ACTIVE-SESSION";

  const loginTimeStr = sessionData?.loginTime || new Date().toLocaleString();

  return (
    <div style={styles.card} className="no-print">
      <div style={styles.cardHeader}>
        <div style={styles.titleGroup}>
          <FiShield style={{ color: "#1976D2", fontSize: 20 }} />
          <h3 style={styles.title}>3. Security & JWT Session Information</h3>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.grid2}>
          {/* Active Sessions Card */}
          <div style={styles.infoBox}>
            <h4 style={styles.boxTitle}>
              <FiMonitor style={{ marginRight: 6, color: "#1976D2" }} /> Active Login Session
            </h4>

            <div style={styles.sessionItem}>
              <div>
                <strong>{sessionData?.device || "Current Windows Browser Station"}</strong>
                <div style={{ fontSize: "12px", color: "#78909C", marginTop: "2px" }}>
                  Worker ID: <strong>{workerId || "—"}</strong> • Logged in: {loginTimeStr}
                </div>
              </div>
              <span style={styles.activeBadge}>
                <FiCheckCircle style={{ marginRight: 4 }} /> Active Now
              </span>
            </div>

            <div style={styles.lastLoginRow}>
              <span>Current Session Expiry:</span>
              <strong>{sessionData?.sessionExpiry || "24 Hours"}</strong>
            </div>
          </div>

          {/* JWT Token & Encryption Info */}
          <div style={styles.infoBox}>
            <h4 style={styles.boxTitle}>
              <FiKey style={{ marginRight: 6, color: "#1976D2" }} /> JWT Session Security Token
            </h4>

            <div style={styles.tokenBox}>
              <span style={styles.tokenLabel}>Bearer Token ({sessionData?.encryption || "HS256 Encrypted"}):</span>
              <code style={styles.tokenVal}>{sessionData?.tokenMasked || tokenFormatted}</code>
              <span style={styles.tokenSub}>
                Token Expiry: {sessionData?.jwtExpiry || "24 Hours"} • Scope: Healthcare Portal
              </span>
            </div>
          </div>
        </div>

        {/* Security Quick Actions */}
        <div style={styles.actionsRow}>
          <button style={styles.passBtn} onClick={onOpenChangePassword}>
            <FiLock style={{ marginRight: 6 }} /> Change Password
          </button>

          <button style={styles.logoutBtn} onClick={onOpenLogoutConfirm}>
            <FiLogOut style={{ marginRight: 6 }} /> Terminate Session & Logout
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
    gap: "20px",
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
    margin: "0 0 12px 0",
    display: "flex",
    alignItems: "center",
  },
  sessionItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ECEFF1",
    marginBottom: "10px",
  },
  activeBadge: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    padding: "4px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
  lastLoginRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
    color: "#546E7A",
  },
  tokenBox: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  tokenLabel: {
    fontSize: "12px",
    color: "#78909C",
    fontWeight: "600",
  },
  tokenVal: {
    backgroundColor: "#E3F2FD",
    color: "#0D47A1",
    padding: "10px",
    borderRadius: "6px",
    fontSize: "12px",
    wordBreak: "break-all",
    fontFamily: "monospace",
  },
  tokenSub: {
    fontSize: "12px",
    color: "#2E7D32",
    fontWeight: "600",
    marginTop: "2px",
  },
  actionsRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    flexWrap: "wrap",
  },
  passBtn: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#37474F",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
  logoutBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    boxShadow: "0 4px 12px rgba(211, 47, 47, 0.25)",
  },
};

export default SecuritySection;
