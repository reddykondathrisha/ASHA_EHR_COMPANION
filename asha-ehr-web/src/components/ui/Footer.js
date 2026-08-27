import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FiHeart,
  FiShield,
  FiCpu,
  FiCode,
  FiHome,
  FiSmile,
  FiLock,
  FiHelpCircle,
} from "react-icons/fi";

const Footer = ({ onOpenHelp }) => {
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer style={styles.footerContainer} className="no-print animate-fade-in">
      <div style={styles.footerInner}>
        {/* FOUR COLUMN GRID */}
        <div style={styles.fourColGrid}>
          {/* COLUMN 1: BRAND */}
          <div style={styles.col}>
            <div style={styles.brandRow} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              <div style={styles.logoBadge}>
                <FiHeart style={{ color: "#FFFFFF", fontSize: 22 }} />
              </div>
              <div>
                <h3 style={styles.brandTitle}>ASHA EHR Companion</h3>
                <span style={styles.brandSub}>Rural Health • Digital Future</span>
              </div>
            </div>

            <p style={styles.missionText}>
              Empowering Accredited Social Health Activists (ASHA) with secure, AI-powered, and offline-capable digital healthcare management tools for rural communities.
            </p>
          </div>

          {/* COLUMN 2: QUICK LINKS */}
          <div style={styles.col}>
            <h4 style={styles.colTitle}>Quick Links</h4>
            <ul style={styles.linkList}>
              <li style={styles.linkItem} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                Home
              </li>
              <li style={styles.linkItem} onClick={() => scrollToSection("features")}>
                Features
              </li>
              <li style={styles.linkItem} onClick={() => scrollToSection("about-platform")}>
                About Platform
              </li>
              <li style={styles.linkItem} onClick={() => scrollToSection("statistics")}>
                Statistics
              </li>
              <li style={styles.linkItem} onClick={() => scrollToSection("project-info")}>
                Project Info
              </li>
            </ul>
          </div>

          {/* COLUMN 3: HEALTHCARE MODULES */}
          <div style={styles.col}>
            <h4 style={styles.colTitle}>Healthcare Modules</h4>
            <ul style={styles.linkList}>
              <li style={styles.linkItem} onClick={() => navigate("/add-maternal")}>
                <FiHeart style={{ color: "#E91E63", marginRight: 6 }} /> Maternal Health & ANC
              </li>
              <li style={styles.linkItem} onClick={() => navigate("/add-child")}>
                <FiSmile style={{ color: "#2E7D32", marginRight: 6 }} /> Child Health & Growth
              </li>
              <li style={styles.linkItem} onClick={() => navigate("/vaccination")}>
                <FiShield style={{ color: "#00ACC1", marginRight: 6 }} /> Immunization Management
              </li>
              <li style={styles.linkItem} onClick={() => navigate("/home-visits")}>
                <FiHome style={{ color: "#ED6C02", marginRight: 6 }} /> Home Visits & Follow-up
              </li>
              <li style={styles.linkItem} onClick={() => navigate("/ai-health-prediction")}>
                <FiCpu style={{ color: "#8E24AA", marginRight: 6 }} /> AI Health Risk Screening
              </li>
            </ul>
          </div>

          {/* COLUMN 4: SUPPORT & TECH */}
          <div style={styles.col}>
            <h4 style={styles.colTitle}>Support & Access</h4>
            <div style={styles.supportBtnGroup}>
              <button
                style={styles.supportBtn}
                onClick={() => {
                  if (onOpenHelp) onOpenHelp();
                  else scrollToSection("about-platform");
                }}
              >
                <FiHelpCircle style={{ marginRight: 6 }} /> Help Center
              </button>
              <button style={styles.signInFooterBtn} onClick={() => navigate("/login")}>
                <FiLock style={{ marginRight: 6 }} /> Sign In
              </button>
            </div>

            <div style={styles.techStackBox}>
              <span style={styles.techTitle}>
                <FiCode style={{ marginRight: 6 }} /> Technology Stack:
              </span>
              <div style={styles.techBadgeGrid}>
                <span style={styles.techBadge}>React</span>
                <span style={styles.techBadge}>FastAPI</span>
                <span style={styles.techBadge}>MongoDB</span>
                <span style={styles.techBadge}>AI/ML</span>
                <span style={styles.techBadge}>Offline Sync</span>
                <span style={styles.techBadge}>JWT Auth</span>
              </div>
            </div>
          </div>
        </div>

        {/* DIVIDER */}
        <div style={styles.divider} />

        {/* BOTTOM FOOTER ROW */}
        <div style={styles.bottomRow}>
          <div style={styles.copyText}>
            © 2026 <strong>ASHA EHR Companion</strong> • Rural Healthcare Innovation
          </div>
          <div style={styles.bottomMeta}>
            <span style={styles.versionBadge}>Version 1.0</span>
            <span style={styles.projectTag}>Developed as a Final Year Engineering Project</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footerContainer: {
    background: "linear-gradient(135deg, #0A192F 0%, #0D47A1 50%, #4A148C 100%)",
    color: "#FFFFFF",
    borderTopLeftRadius: "28px",
    borderTopRightRadius: "28px",
    boxShadow: "0 -10px 40px rgba(10, 25, 47, 0.4)",
    marginTop: "60px",
    position: "relative",
    overflow: "hidden",
  },
  footerInner: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "50px 32px 30px 32px",
    boxSizing: "border-box",
  },
  fourColGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "36px",
    marginBottom: "40px",
  },
  col: {
    display: "flex",
    flexDirection: "column",
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
    cursor: "pointer",
  },
  logoBadge: {
    width: "44px",
    height: "44px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #1976D2 0%, #8E24AA 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 16px rgba(142, 36, 170, 0.3)",
    flexShrink: 0,
  },
  brandTitle: {
    fontSize: "19px",
    fontWeight: "800",
    color: "#FFFFFF",
    margin: 0,
    letterSpacing: "-0.4px",
  },
  brandSub: {
    fontSize: "12px",
    color: "#81D4FA",
    fontWeight: "600",
  },
  missionText: {
    fontSize: "13.5px",
    lineHeight: "1.65",
    color: "#E0E0E0",
    margin: 0,
    fontWeight: "400",
  },
  colTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#FFFFFF",
    margin: "0 0 16px 0",
    letterSpacing: "-0.3px",
  },
  linkList: {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  linkItem: {
    fontSize: "13.5px",
    color: "#B0BEC5",
    cursor: "pointer",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    transition: "color 0.2s ease",
  },
  supportBtnGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "20px",
  },
  supportBtn: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    color: "#FFFFFF",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    borderRadius: "12px",
    padding: "10px 16px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  signInFooterBtn: {
    background: "linear-gradient(135deg, #1976D2 0%, #8E24AA 100%)",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "12px",
    padding: "10px 16px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 14px rgba(142, 36, 170, 0.3)",
  },
  techStackBox: {
    backgroundColor: "rgba(0, 0, 0, 0.25)",
    borderRadius: "14px",
    padding: "12px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  techTitle: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#81D4FA",
    display: "flex",
    alignItems: "center",
    marginBottom: "8px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  techBadgeGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  techBadge: {
    backgroundColor: "rgba(25, 118, 210, 0.35)",
    color: "#FFFFFF",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "700",
    border: "1px solid rgba(129, 212, 250, 0.3)",
  },
  divider: {
    height: "1px",
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    marginBottom: "24px",
  },
  bottomRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    fontSize: "13px",
    color: "#90A4AE",
  },
  copyText: {
    lineHeight: "1.4",
  },
  bottomMeta: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  versionBadge: {
    backgroundColor: "rgba(0, 172, 193, 0.2)",
    color: "#80DEEA",
    padding: "3px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "800",
    border: "1px solid rgba(128, 222, 234, 0.4)",
  },
  projectTag: {
    fontSize: "12px",
    color: "#81D4FA",
    fontWeight: "600",
  },
};

export default Footer;
