import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiLock,
  FiShield,
  FiCpu,
  FiWifiOff,
  FiArrowLeft,
  FiActivity,
  FiKey,
} from "react-icons/fi";
import Toast from "./Toast";

const AuthLayout = ({
  title,
  subtitle,
  children,
  footerLinks,
  toast = { message: "", type: "info" },
  onCloseToast,
  illustrationType = "login",
  icon,
  iconBg = "rgba(25, 118, 210, 0.12)",
}) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Determine specific icon per page
  const getHeaderIcon = () => {
    if (icon) return icon;
    if (illustrationType === "signup") {
      return <FiShield style={{ color: "#2E7D32", fontSize: 26 }} />;
    }
    if (illustrationType === "forgot") {
      return <FiKey style={{ color: "#ED6C02", fontSize: 26 }} />;
    }
    return <FiActivity style={{ color: "#1976D2", fontSize: 26 }} />;
  };

  return (
    <div style={styles.pageWrapper} className="no-print">
      <Toast message={toast.message} type={toast.type} onClose={onCloseToast} />

      {/* FULL-SCREEN AMBIENT GLOW SPOTS */}
      <div style={styles.bgGlowSpot1} />
      <div style={styles.bgGlowSpot2} />

      {/* HEALTHCARE BACKGROUND SCENES */}
      <div style={styles.fullBgOverlay}>
        {illustrationType === "login" && (
          <svg style={styles.fullBgSvg} viewBox="0 0 1440 900" fill="none" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="bgSky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E0F7FA" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#F4F8FC" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="1440" height="900" fill="url(#bgSky)" />
            <circle cx="1200" cy="150" r="220" fill="#FFF9C4" opacity="0.25" />
            <path d="M0 620 Q360 480 720 560 T1440 500 L1440 900 L0 900 Z" fill="#BBDEFB" opacity="0.2" />
            <path d="M0 720 Q480 580 960 660 T1440 620 L1440 900 L0 900 Z" fill="#90CAF9" opacity="0.2" />
          </svg>
        )}
      </div>

      {/* TOP FLOATING BACK TO HOME BUTTON */}
      <div style={isMobile ? styles.topNavMobile : styles.topNav}>
        <button
          style={styles.backHomeBtn}
          onClick={() => navigate("/")}
          title="Back to Landing Page"
          className="btn-ripple"
        >
          <FiArrowLeft style={{ marginRight: 6 }} /> Back to Home
        </button>
      </div>

      {/* CENTERED GLASSMORPHISM AUTHENTICATION CARD */}
      <div style={styles.centerContainer}>
        <div
          style={{
            ...styles.authCard,
            padding: isMobile ? "24px 18px" : "38px 34px",
            margin: isMobile ? "60px 0 20px 0" : "auto 0",
          }}
          className="glass-card animate-slide-up"
        >
          {/* BRAND HEADER */}
          <div style={styles.cardHeader}>
            <div style={{ ...styles.cardIconCircle, backgroundColor: iconBg }}>
              {getHeaderIcon()}
            </div>
            <h2 style={styles.brandTitle}>ASHA EHR Companion</h2>
            <span style={styles.brandSub}>Electronic Health Record System</span>
          </div>

          {/* WELCOME MESSAGE */}
          <div style={styles.welcomeGroup}>
            <h1 style={{ ...styles.welcomeTitle, fontSize: isMobile ? "20px" : "24px" }}>
              {title}
            </h1>
            <p style={styles.welcomeSubtitle}>{subtitle}</p>
          </div>

          {/* FORM CONTAINER */}
          <div style={styles.formContent}>{children}</div>

          {/* SECONDARY LINKS */}
          {footerLinks && <div style={styles.linksContainer}>{footerLinks}</div>}

          {/* TRUST BADGES ROW */}
          <div style={{ ...styles.trustRow, gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(2, 1fr)" }}>
            <div style={styles.trustItem}>
              <FiLock style={{ color: "#1976D2", marginRight: 4 }} />
              <span>Secure Login</span>
            </div>
            <div style={styles.trustItem}>
              <FiCpu style={{ color: "#8E24AA", marginRight: 4 }} />
              <span>AI Powered</span>
            </div>
            <div style={styles.trustItem}>
              <FiWifiOff style={{ color: "#ED6C02", marginRight: 4 }} />
              <span>Offline Support</span>
            </div>
            <div style={styles.trustItem}>
              <FiShield style={{ color: "#2E7D32", marginRight: 4 }} />
              <span>Protected EHR</span>
            </div>
          </div>

          {/* FOOTER NOTE */}
          <div style={styles.cardFooter}>
            © 2026 ASHA EHR Companion • Empowering ASHA Workers
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  pageWrapper: {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: "#F4F8FC",
    background: "linear-gradient(135deg, #F4F8FC 0%, #EBF3FA 50%, #E3EDF7 100%)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    overflowX: "hidden",
    overflowY: "auto",
    boxSizing: "border-box",
    padding: "16px 12px",
  },
  bgGlowSpot1: {
    position: "fixed",
    top: "-120px",
    right: "-120px",
    width: "550px",
    height: "550px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(25, 118, 210, 0.1) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
  },
  bgGlowSpot2: {
    position: "fixed",
    bottom: "-120px",
    left: "-120px",
    width: "550px",
    height: "550px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(0, 172, 193, 0.08) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
  },
  fullBgOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: 1,
  },
  fullBgSvg: {
    width: "100%",
    height: "100%",
    display: "block",
  },
  topNav: {
    position: "absolute",
    top: "20px",
    left: "24px",
    zIndex: 100,
  },
  topNavMobile: {
    position: "relative",
    alignSelf: "flex-start",
    marginBottom: "12px",
    zIndex: 100,
  },
  backHomeBtn: {
    padding: "10px 16px",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.85)",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(14px)",
    color: "#1565C0",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    boxShadow: "0 6px 18px rgba(25, 118, 210, 0.08)",
    minHeight: "44px",
  },
  centerContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
    boxSizing: "border-box",
  },
  authCard: {
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderRadius: "24px",
    width: "470px",
    maxWidth: "100%",
    boxShadow: "0 18px 45px rgba(13, 71, 161, 0.14)",
    border: "1px solid rgba(255, 255, 255, 0.95)",
    textAlign: "center",
    boxSizing: "border-box",
  },
  cardHeader: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "16px",
  },
  cardIconCircle: {
    width: "50px",
    height: "50px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "10px",
    boxShadow: "0 6px 16px rgba(25, 118, 210, 0.12)",
  },
  brandTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
    letterSpacing: "-0.4px",
  },
  brandSub: {
    fontSize: "11px",
    color: "#546E7A",
    fontWeight: "600",
  },
  welcomeGroup: {
    marginBottom: "20px",
  },
  welcomeTitle: {
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 6px 0",
    letterSpacing: "-0.5px",
  },
  welcomeSubtitle: {
    fontSize: "13px",
    color: "#546E7A",
    margin: 0,
    lineHeight: "1.4",
  },
  formContent: {
    textAlign: "left",
    marginBottom: "16px",
  },
  linksContainer: {
    marginBottom: "20px",
  },
  trustRow: {
    display: "grid",
    gap: "8px",
    paddingTop: "16px",
    borderTop: "1px solid #ECEFF1",
    marginBottom: "14px",
  },
  trustItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "11px",
    fontWeight: "700",
    color: "#37474F",
    backgroundColor: "#F4F8FC",
    padding: "8px 6px",
    borderRadius: "10px",
    border: "1px solid #E3F2FD",
  },
  cardFooter: {
    fontSize: "11px",
    color: "#90A4AE",
    fontWeight: "600",
  },
};

export default AuthLayout;
