import React, { useState, useEffect } from "react";
import {
  FiBell,
  FiUser,
  FiLogOut,
  FiClock,
  FiActivity,
  FiCalendar,
  FiRefreshCw,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { getAssignedVillages } from "../../utils/villageUtils";

const DashboardHeader = ({
  workerId,
  workerName,
  unreadCount = 0,
  onToggleNotifications,
  onRefresh,
  refreshing = false,
}) => {
  const navigate = useNavigate();
  const [timeStr, setTimeStr] = useState("");
  const [isOnline, setIsOnline] = useState(typeof navigator !== "undefined" ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(interval);
    };
  }, []);

  const currentHour = new Date().getHours();
  let greeting = "Good Evening";
  if (currentHour < 12) greeting = "Good Morning";
  else if (currentHour < 17) greeting = "Good Afternoon";

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div style={styles.container} className="no-print animate-fade-in">
      <div style={styles.heroCard}>
        {/* Full-width Background Healthcare Illustration (Opacity 18%-22%) */}
        <div style={styles.bgIllustrationContainer}>
          <svg
            style={styles.fullWidthSvg}
            viewBox="0 0 1200 240"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="hillGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.22)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0.02)" />
              </linearGradient>
              <linearGradient id="hillGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="rgba(77, 208, 225, 0.25)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0.0)" />
              </linearGradient>
              <linearGradient id="glowPulse" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.4)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0.0)" />
              </linearGradient>
            </defs>

            {/* Medical Cross Watermarks */}
            <path d="M120 40 h20 v-20 h20 v20 h20 v20 h-20 v20 h-20 v-20 h-20 z" fill="rgba(255, 255, 255, 0.08)" />
            <path d="M450 30 h16 v-16 h16 v16 h16 v16 h-16 v16 h-16 v-16 h-16 z" fill="rgba(255, 255, 255, 0.06)" />
            <path d="M820 50 h24 v-24 h24 v24 h24 v24 h-24 v24 h-24 v-24 h-24 z" fill="rgba(255, 255, 255, 0.07)" />

            {/* Rural Green Hills & Terrain Silhouettes */}
            <path
              d="M0,160 Q250,110 550,150 T1200,120 L1200,240 L0,240 Z"
              fill="url(#hillGrad1)"
            />
            <path
              d="M0,185 Q350,140 750,175 T1200,160 L1200,240 L0,240 Z"
              fill="url(#hillGrad2)"
            />

            {/* Trees Silhouette along hills */}
            <circle cx="280" cy="142" r="14" fill="rgba(255,255,255,0.18)" />
            <rect x="278" y="152" width="4" height="16" fill="rgba(255,255,255,0.2)" />
            <circle cx="310" cy="146" r="11" fill="rgba(255,255,255,0.15)" />
            <rect x="309" y="154" width="3" height="14" fill="rgba(255,255,255,0.2)" />

            <circle cx="920" cy="140" r="16" fill="rgba(255,255,255,0.16)" />
            <rect x="918" y="150" width="4" height="18" fill="rgba(255,255,255,0.2)" />

            {/* Rural Sub-Center Healthcare Clinic Building */}
            <g transform="translate(680, 85)">
              <rect x="0" y="30" width="120" height="85" rx="8" fill="rgba(255, 255, 255, 0.22)" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1.5" />
              <path d="M-10,35 L60,-10 L130,35 Z" fill="rgba(255, 255, 255, 0.32)" />
              {/* Clinic Red Cross Emblem */}
              <rect x="52" y="10" width="16" height="5" rx="1" fill="#FFFFFF" />
              <rect x="57.5" y="4.5" width="5" height="16" rx="1" fill="#FFFFFF" />
              <rect x="45" y="70" width="30" height="45" rx="2" fill="rgba(255,255,255,0.35)" />
              <rect x="15" y="50" width="20" height="20" rx="3" fill="rgba(255,255,255,0.25)" />
              <rect x="85" y="50" width="20" height="20" rx="3" fill="rgba(255,255,255,0.25)" />
            </g>

            {/* Village Health Camp Tent */}
            <g transform="translate(860, 115)">
              <path d="M0,70 L50,10 L100,70 Z" fill="rgba(255, 255, 255, 0.25)" stroke="rgba(255, 255, 255, 0.4)" />
              <path d="M25,70 L50,30 L75,70 Z" fill="rgba(255, 255, 255, 0.15)" />
              <rect x="46" y="25" width="8" height="3" fill="#FFFFFF" />
              <rect x="48.5" y="22.5" width="3" height="8" fill="#FFFFFF" />
            </g>

            {/* ASHA Worker with Tablet Silhouette */}
            <g transform="translate(480, 95)">
              {/* Head & Body */}
              <circle cx="25" cy="20" r="14" fill="rgba(255,255,255,0.4)" />
              <path d="M0,70 C0,40 50,40 50,70 Z" fill="rgba(255,255,255,0.4)" />
              {/* Tablet Device glowing in hand */}
              <rect x="30" y="38" width="18" height="26" rx="3" fill="#FFFFFF" stroke="#80DEEA" strokeWidth="2" />
              <rect x="33" y="41" width="12" height="18" rx="1" fill="#0D47A1" />
            </g>

            {/* Mother and Child Silhouette */}
            <g transform="translate(560, 105)">
              <circle cx="20" cy="18" r="12" fill="rgba(255,255,255,0.35)" />
              <path d="M0,60 C0,36 40,36 40,60 Z" fill="rgba(255,255,255,0.35)" />
              {/* Newborn Child held in arms */}
              <circle cx="28" cy="38" r="7" fill="rgba(255,255,255,0.45)" />
              <ellipse cx="30" cy="48" rx="7" ry="10" fill="rgba(255,255,255,0.45)" />
            </g>

            {/* Wave Patterns & Pulse Connecting Lines */}
            <path
              d="M0,130 Q200,130 350,90 T700,130 T1050,90 T1200,130"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="2.5"
              fill="none"
              strokeDasharray="6 4"
            />
            <path
              d="M0,150 Q300,170 500,140 T900,160 T1200,140"
              stroke="rgba(128, 222, 234, 0.35)"
              strokeWidth="2"
              fill="none"
            />

            {/* Soft Glowing Particles */}
            <circle cx="150" cy="80" r="8" fill="rgba(255,255,255,0.3)" />
            <circle cx="380" cy="70" r="6" fill="rgba(128,222,234,0.4)" />
            <circle cx="640" cy="50" r="10" fill="rgba(255,255,255,0.25)" />
            <circle cx="1020" cy="65" r="7" fill="rgba(144,202,249,0.4)" />
          </svg>
        </div>

        {/* Soft Ambient Glowing Spots */}
        <div style={styles.heroGlowSpot1} />
        <div style={styles.heroGlowSpot2} />

        {/* LEFT SIDE CONTENT */}
        <div style={styles.leftCol}>
          <div style={styles.badgeRow}>
            <span style={styles.brandTitleTag}>
              <FiActivity style={{ marginRight: 6, fontSize: 14 }} />
              ASHA EHR Companion
            </span>

            <span
              style={{
                ...styles.statusBadge,
                backgroundColor: isOnline ? "rgba(46, 125, 50, 0.25)" : "rgba(211, 47, 47, 0.25)",
                borderColor: isOnline ? "rgba(129, 199, 132, 0.5)" : "rgba(239, 154, 154, 0.5)",
              }}
            >
              <span
                style={{
                  ...styles.greenDot,
                  backgroundColor: isOnline ? "#4CAF50" : "#F44336",
                }}
                className="pulse-glow-dot"
              />
              {isOnline ? "Online Status • FastAPI & MongoDB" : "Offline Status • Encrypted Cache"}
            </span>

            <span style={styles.workerBadge}>
              Worker ID: <strong>{workerId || "ASH-1001"}</strong>
            </span>

            {(() => {
              const assigned = getAssignedVillages();
              const label = assigned.length > 1 ? "Assigned Villages" : "Assigned Village";
              return (
                <span style={{ ...styles.workerBadge, backgroundColor: "rgba(13, 71, 161, 0.4)", borderColor: "#90CAF9" }}>
                  {label}: <strong>{assigned.join(", ")}</strong>
                </span>
              );
            })()}
          </div>

          <h1 style={styles.greetingTitle}>
            {greeting},{" "}
            <span style={styles.highlightName}>
              {workerName || "ASHA Health Worker"} 👋
            </span>
          </h1>

          <p style={styles.subtitle}>
            Rural Public Health Information System • Electronic Health Record Companion
          </p>

          <div style={styles.dateTimeRow}>
            <span style={styles.timeTag}>
              <FiCalendar style={{ marginRight: 6, color: "#90CAF9" }} /> {todayFormatted}
            </span>
            <span style={styles.clockTag}>
              <FiClock style={{ marginRight: 6, color: "#80DEEA" }} />
              <strong>{timeStr}</strong>
            </span>
          </div>
        </div>

        {/* RIGHT SIDE CONTENT */}
        <div style={styles.rightCol}>
          <div style={styles.actionButtons}>
            {/* Refresh Button */}
            {onRefresh && (
              <button
                style={{
                  ...styles.profileBtn,
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  borderColor: "rgba(255, 255, 255, 0.4)",
                  color: "#FFFFFF",
                  opacity: refreshing ? 0.7 : 1,
                  cursor: refreshing ? "not-allowed" : "pointer",
                }}
                onClick={onRefresh}
                disabled={refreshing}
                title="Refresh Real-time Dashboard Data"
                className="btn-ripple hover-scale"
              >
                <FiRefreshCw
                  style={{
                    marginRight: 6,
                    fontSize: 16,
                    animation: refreshing ? "spin 1s linear infinite" : "none",
                  }}
                />
                {refreshing ? "Refreshing..." : "Refresh"}
              </button>
            )}

            {/* Notification Button */}
            <button
              style={styles.iconBtn}
              onClick={onToggleNotifications}
              title="Notification Center"
              className="btn-ripple hover-scale"
            >
              <FiBell style={{ fontSize: 20 }} />
              {unreadCount > 0 && (
                <span style={styles.notifBadge}>{unreadCount}</span>
              )}
            </button>

            {/* Profile Button */}
            <button
              style={styles.profileBtn}
              onClick={() => navigate("/profile")}
              title="ASHA Worker Profile"
              className="btn-ripple hover-scale"
            >
              <FiUser style={{ marginRight: 8, fontSize: 17 }} /> Profile
            </button>

            {/* Logout Button */}
            <button
              style={styles.logoutBtn}
              onClick={handleLogout}
              title="Log Out of System"
              className="btn-ripple hover-scale"
            >
              <FiLogOut style={{ marginRight: 8, fontSize: 17 }} /> Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "28px",
  },
  heroCard: {
    background: "linear-gradient(135deg, #0B3C85 0%, #1565C0 40%, #1976D2 75%, #00838F 100%)",
    color: "#FFFFFF",
    borderRadius: "24px",
    padding: "32px 36px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    boxShadow: "0 18px 45px rgba(11, 60, 133, 0.32)",
    flexWrap: "wrap",
    gap: "24px",
    minHeight: "190px",
  },
  bgIllustrationContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.22,
    pointerEvents: "none",
    zIndex: 0,
  },
  fullWidthSvg: {
    width: "100%",
    height: "100%",
  },
  heroGlowSpot1: {
    position: "absolute",
    top: "-100px",
    right: "15%",
    width: "350px",
    height: "350px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
    zIndex: 1,
  },
  heroGlowSpot2: {
    position: "absolute",
    bottom: "-120px",
    left: "25%",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(128, 222, 234, 0.16) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
    zIndex: 1,
  },
  leftCol: {
    display: "flex",
    flexDirection: "column",
    zIndex: 2,
    maxWidth: "640px",
  },
  badgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px",
    flexWrap: "wrap",
  },
  brandTitleTag: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    color: "#FFFFFF",
    padding: "5px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid rgba(255, 255, 255, 0.3)",
  },
  statusBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    color: "#1B5E20",
    padding: "5px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
  },
  greenDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#2E7D32",
    marginRight: "6px",
  },
  workerBadge: {
    backgroundColor: "rgba(0, 0, 0, 0.22)",
    backdropFilter: "blur(12px)",
    color: "#FFFFFF",
    padding: "5px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid rgba(255, 255, 255, 0.2)",
  },
  greetingTitle: {
    fontSize: "32px",
    fontWeight: "800",
    margin: "0 0 6px 0",
    letterSpacing: "-0.6px",
    lineHeight: "1.2",
  },
  highlightName: {
    color: "#E3F2FD",
    background: "linear-gradient(90deg, #FFFFFF 0%, #E3F2FD 100%)",
    WebkitBackgroundClip: "text",
  },
  subtitle: {
    fontSize: "14px",
    opacity: 0.95,
    margin: "0 0 16px 0",
    lineHeight: "1.4",
    fontWeight: "500",
  },
  dateTimeRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  timeTag: {
    fontSize: "13px",
    backgroundColor: "rgba(0, 0, 0, 0.25)",
    backdropFilter: "blur(10px)",
    padding: "6px 16px",
    borderRadius: "12px",
    display: "inline-flex",
    alignItems: "center",
    fontWeight: "600",
    border: "1px solid rgba(255, 255, 255, 0.15)",
  },
  clockTag: {
    fontSize: "13px",
    backgroundColor: "rgba(0, 0, 0, 0.25)",
    backdropFilter: "blur(10px)",
    padding: "6px 16px",
    borderRadius: "12px",
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid rgba(255, 255, 255, 0.15)",
  },
  rightCol: {
    display: "flex",
    alignItems: "center",
    zIndex: 2,
  },
  actionButtons: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  iconBtn: {
    position: "relative",
    width: "48px",
    height: "48px",
    borderRadius: "16px",
    border: "1px solid rgba(255, 255, 255, 0.35)",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    color: "#FFFFFF",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
  },
  notifBadge: {
    position: "absolute",
    top: "4px",
    right: "4px",
    backgroundColor: "#FF5252",
    color: "#FFFFFF",
    borderRadius: "10px",
    fontSize: "11px",
    fontWeight: "800",
    padding: "2px 6px",
    lineHeight: 1,
    boxShadow: "0 2px 8px rgba(255, 82, 82, 0.4)",
  },
  profileBtn: {
    padding: "12px 20px",
    borderRadius: "16px",
    border: "1px solid rgba(255, 255, 255, 0.35)",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
  },
  logoutBtn: {
    padding: "12px 22px",
    borderRadius: "16px",
    border: "none",
    backgroundColor: "#D32F2F",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    boxShadow: "0 6px 20px rgba(211, 47, 47, 0.4)",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
  },
};

export default DashboardHeader;
