import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../config";
import {
  FiLock,
  FiShield,
  FiCpu,
  FiWifiOff,
  FiCheckCircle,
  FiHeart,
  FiSmile,
  FiHelpCircle,
  FiActivity,
  FiUsers,
  FiCalendar,
  FiX,
  FiCompass,
  FiLayers,
  FiDatabase,
  FiCheckSquare,
  FiBookOpen,
  FiHome,
  FiMenu,
  FiCloud,
  FiSmartphone,
  FiServer,
  FiTrendingUp,
  FiZap,
  FiFileText,
  FiRefreshCw,
  FiCode,
} from "react-icons/fi";
import logo from "../assets/logo.png";
import Footer from "../components/ui/Footer";

function SplashScreen() {
  const navigate = useNavigate();

  const [showHelpModal, setShowHelpModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [loadingStats, setLoadingStats] = useState(true);
  const [stats, setStats] = useState({
    totalPatients: 0,
    registeredMothers: 0,
    registeredChildren: 0,
    homeVisitsCompleted: 0,
    followupsScheduled: 0,
  });

  const workerId = localStorage.getItem("workerId") || "ASH-1001";
  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(token);

  // Fetch Real Statistics from FastAPI / MongoDB
  useEffect(() => {
    const fetchRealStats = async () => {
      setLoadingStats(true);
      try {
        let res;
        try {
          res = await axios.get(`${API_BASE_URL}/api/command-center?worker_id=${workerId}`);
        } catch (e) {
          res = await axios.get(`${API_BASE_URL}/dashboard/summary`);
        }

        if (res && res.data) {
          const s = res.data.summary || res.data.stats || res.data;
          setStats({
            totalPatients: s.totalPatients ?? 0,
            registeredMothers: s.pregnantWomen ?? s.totalPregnant ?? 0,
            registeredChildren: s.childRecords ?? s.totalChildren ?? 0,
            homeVisitsCompleted: s.telemedicineConsultations ?? s.telemedSessions ?? s.todaysVisits ?? 0,
            followupsScheduled: s.followupsDueToday ?? s.followupsDue ?? 0,
          });
        }
      } catch (err) {
        console.error("Error loading landing page statistics:", err);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchRealStats();
  }, [workerId]);

  const handleSignIn = () => {
    if (isLoggedIn) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  const scrollToSection = (id) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const modulesList = [
    {
      title: "Maternal Health & ANC",
      themeColor: "#E91E63",
      bgLight: "#FCE4EC",
      badgeText: "ANC Care & High-Risk Alerts",
      desc: "Track pregnancies, ANC visits, EDD calculation, gestational indicators and high-risk follow-up care.",
      icon: <FiHeart style={{ color: "#E91E63", fontSize: 24 }} />,
      route: "/add-maternal",
      tags: ["Pregnancy", "ANC Checks", "EDD Tracker"],
    },
    {
      title: "Child Health & Nutrition",
      themeColor: "#2E7D32",
      bgLight: "#E8F5E9",
      badgeText: "Pediatric Growth & SAM/MAM",
      desc: "Monitor pediatric health, WHO growth metrics, SAM/MAM nutritional status, and developmental follow-up.",
      icon: <FiSmile style={{ color: "#2E7D32", fontSize: 24 }} />,
      route: "/add-child",
      tags: ["Growth Curve", "WHO Nutrition", "Infant Care"],
    },
    {
      title: "Immunization Management",
      themeColor: "#00ACC1",
      bgLight: "#E0F7FA",
      badgeText: "Infant Vaccine Schedules",
      desc: "Track vaccine administration, due doses, infant immunization schedules, and field vaccination checkups.",
      icon: <FiShield style={{ color: "#00ACC1", fontSize: 24 }} />,
      route: "/vaccination",
      tags: ["Vaccine Roster", "Due Reminders", "Dose History"],
    },
    {
      title: "Home Visits & Follow-up",
      themeColor: "#ED6C02",
      bgLight: "#FFF3E0",
      badgeText: "Replaces Telemedicine",
      desc: "Record patient home visits, clinical observations, vital measurements, medication adherence, and next follow-up dates.",
      icon: <FiHome style={{ color: "#ED6C02", fontSize: 24 }} />,
      route: "/home-visits",
      tags: ["Doorstep Care", "Vitals Log", "Follow-ups"],
    },
    {
      title: "AI Health Risk Screening",
      themeColor: "#8E24AA",
      bgLight: "#F3E5F5",
      badgeText: "Decision Support Engine",
      desc: "Machine-learning risk assessment engine providing clinical decision-support indicators for early medical officer intervention.",
      icon: <FiCpu style={{ color: "#8E24AA", fontSize: 24 }} />,
      route: "/ai-health-prediction",
      tags: ["Risk Scoring", "Triage Assist", "Decision Support"],
    },
  ];

  const featureCards = [
    { title: "Secure Patient Records", icon: <FiShield style={{ color: "#1976D2" }} />, accent: "#1976D2", bg: "#E3F2FD" },
    { title: "AI-Assisted Screening", icon: <FiCpu style={{ color: "#8E24AA" }} />, accent: "#8E24AA", bg: "#F3E5F5" },
    { title: "Offline Data Entry", icon: <FiWifiOff style={{ color: "#ED6C02" }} />, accent: "#ED6C02", bg: "#FFF3E0" },
    { title: "Home Visit Tracking", icon: <FiHome style={{ color: "#2E7D32" }} />, accent: "#2E7D32", bg: "#E8F5E9" },
    { title: "Follow-up Management", icon: <FiCalendar style={{ color: "#E91E63" }} />, accent: "#E91E63", bg: "#FCE4EC" },
    { title: "Real-time Analytics", icon: <FiTrendingUp style={{ color: "#00ACC1" }} />, accent: "#00ACC1", bg: "#E0F7FA" },
    { title: "Reports & PDF", icon: <FiFileText style={{ color: "#009688" }} />, accent: "#009688", bg: "#E0F2F1" },
    { title: "Offline Synchronization", icon: <FiRefreshCw style={{ color: "#F57C00" }} />, accent: "#F57C00", bg: "#FFF8E1" },
  ];

  return (
    <div style={styles.pageWrapper}>
      {/* STICKY GLASS HEADER */}
      <header style={styles.headerBar} className="no-print">
        <div style={styles.headerInner}>
          {/* BRANDING */}
          <div style={styles.brandGroup} onClick={() => scrollToSection("home")}>
            <img src={logo} alt="ASHA Logo" style={styles.headerLogo} />
            <div style={styles.brandTitleGroup}>
              <span style={styles.headerBrandTitle}>ASHA EHR Companion</span>
              <span style={styles.headerBrandSub}>Rural Health • Digital Future</span>
            </div>
          </div>

          {/* DESKTOP NAVIGATION */}
          <nav style={styles.navLinks} className="desktop-nav">
            <span
              style={{
                ...styles.navItem,
                ...(activeNav === "home" ? styles.navItemActive : {}),
              }}
              onClick={() => scrollToSection("home")}
            >
              Home
            </span>
            <span
              style={{
                ...styles.navItem,
                ...(activeNav === "features" ? styles.navItemActive : {}),
              }}
              onClick={() => scrollToSection("features")}
            >
              Features
            </span>
            <span
              style={{
                ...styles.navItem,
                ...(activeNav === "about-platform" ? styles.navItemActive : {}),
              }}
              onClick={() => scrollToSection("about-platform")}
            >
              About Platform
            </span>
            <span
              style={{
                ...styles.navItem,
                ...(activeNav === "statistics" ? styles.navItemActive : {}),
              }}
              onClick={() => scrollToSection("statistics")}
            >
              Statistics
            </span>
            <span
              style={{
                ...styles.navItem,
                ...(activeNav === "project-info" ? styles.navItemActive : {}),
              }}
              onClick={() => scrollToSection("project-info")}
            >
              Project Info
            </span>
          </nav>

          {/* HEADER ACTIONS */}
          <div style={styles.headerActions}>
            <button
              style={styles.helpBtn}
              onClick={() => setShowHelpModal(true)}
              title="Open Operational Help Center"
            >
              <FiHelpCircle style={{ marginRight: 6 }} /> Help Center
            </button>

            <button style={styles.headerSignInBtn} onClick={handleSignIn}>
              <FiLock style={{ marginRight: 6 }} /> {isLoggedIn ? "Go to Dashboard" : "Sign In"}
            </button>

            {/* MOBILE MENU TOGGLE BUTTON */}
            <button
              style={styles.mobileMenuToggleBtn}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU DROPDOWN */}
        {mobileMenuOpen && (
          <div style={styles.mobileMenuDropdown}>
            <div style={styles.mobileNavItem} onClick={() => scrollToSection("home")}>
              Home
            </div>
            <div style={styles.mobileNavItem} onClick={() => scrollToSection("features")}>
              Features
            </div>
            <div style={styles.mobileNavItem} onClick={() => scrollToSection("about-platform")}>
              About Platform
            </div>
            <div style={styles.mobileNavItem} onClick={() => scrollToSection("statistics")}>
              Statistics
            </div>
            <div style={styles.mobileNavItem} onClick={() => scrollToSection("project-info")}>
              Project Info
            </div>
          </div>
        )}
      </header>

      {/* HELP CENTER MODAL */}
      {showHelpModal && (
        <div style={styles.modalOverlay} onClick={() => setShowHelpModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={styles.modalIconBox}>
                  <FiBookOpen style={{ color: "#FFFFFF", fontSize: "20px" }} />
                </div>
                <div>
                  <h3 style={styles.modalTitle}>ASHA EHR Companion • Help Center</h3>
                  <p style={styles.modalSub}>Operational workflow guides for field workers</p>
                </div>
              </div>
              <button style={styles.modalCloseBtn} onClick={() => setShowHelpModal(false)}>
                <FiX />
              </button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.helpGrid}>
                <div style={styles.helpCard}>
                  <h4 style={styles.helpCardTitle}>🔐 1. Sign In & Authentication</h4>
                  <p style={styles.helpCardText}>
                    Authorized ASHA workers sign in using registered Worker IDs (e.g. ASH-1001) and secure credentials. Session state is managed safely via JWT authentication.
                  </p>
                </div>

                <div style={styles.helpCard}>
                  <h4 style={styles.helpCardTitle}>👥 2. Patient Registration</h4>
                  <p style={styles.helpCardText}>
                    Add new patients with demographic details, village location, age, gender, and contact info under the Patient Management section.
                  </p>
                </div>

                <div style={styles.helpCard}>
                  <h4 style={styles.helpCardTitle}>🏠 3. Home Visit & Doorstep Clinical Care</h4>
                  <p style={styles.helpCardText}>
                    Record doorstep field visits in "Home Visits & Follow-up". Log observations, BP, pulse, hemoglobin, symptoms, and medication adherence.
                  </p>
                </div>

                <div style={styles.helpCard}>
                  <h4 style={styles.helpCardTitle}>📅 4. Scheduled Follow-up Tracking</h4>
                  <p style={styles.helpCardText}>
                    Schedule next checkup dates for high-risk mothers, pediatric growth reviews, and chronic patients. Reminders synchronize with your Command Center.
                  </p>
                </div>

                <div style={styles.helpCard}>
                  <h4 style={styles.helpCardTitle}>📡 5. Offline Record Sync</h4>
                  <p style={styles.helpCardText}>
                    Work uninterrupted in remote villages with zero mobile coverage. Health records save locally in encrypted storage and auto-sync when network restores.
                  </p>
                </div>

                <div style={styles.helpCard}>
                  <h4 style={styles.helpCardTitle}>📊 6. Sub-Center Reports & Exports</h4>
                  <p style={styles.helpCardText}>
                    Generate sub-center coverage summaries, maternal ANC checkup registers, and child immunization rosters with instant CSV report downloads.
                  </p>
                </div>
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button style={styles.modalGotItBtn} onClick={() => setShowHelpModal(false)}>
                Got It • Close Help Center
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main style={styles.mainContainer}>
        {/* HERO SECTION */}
        <section id="home" style={styles.heroSection} className="animate-fade-in">
          {/* DECORATIVE BACKGROUND BUBBLES */}
          <div style={styles.heroGlowSpot1} />
          <div style={styles.heroGlowSpot2} />
          <div style={styles.heroGlowSpot3} />

          <div style={styles.heroContentGrid}>
            {/* HERO LEFT COLUMN */}
            <div style={styles.heroTextCol}>
              <div style={styles.topBadgeRow}>
                <span style={styles.heroBadge}>
                  <FiShield style={{ marginRight: 6, color: "#1565C0" }} />
                  Rural Healthcare
                </span>
                <span style={styles.offlineBadge}>
                  <FiWifiOff style={{ marginRight: 4 }} /> Offline Capable
                </span>
              </div>

              <h1 style={styles.welcomeTitle}>
                Empowering Rural Healthcare Through <span style={styles.multiGradientTitle}>Digital Innovation</span>
              </h1>

              <p style={styles.welcomeDescription}>
                ASHA EHR Companion helps ASHA workers securely manage patient records, maternal and child healthcare, immunization, home visits, follow-up care, AI-assisted health risk screening and healthcare reporting.
              </p>

              {/* ACTION BUTTONS */}
              <div style={styles.actionBtnGroup}>
                <button
                  style={styles.primaryBtn}
                  className="btn-ripple hover-lift"
                  onClick={handleSignIn}
                >
                  <FiLock style={{ marginRight: 10, fontSize: 18 }} />
                  <span>{isLoggedIn ? "Open Dashboard →" : "Sign In to Continue"}</span>
                </button>

                <button
                  style={styles.secondaryBtn}
                  className="btn-ripple"
                  onClick={() => scrollToSection("features")}
                >
                  <FiCompass style={{ marginRight: 8, fontSize: 16 }} />
                  <span>Explore Platform</span>
                </button>
              </div>

              {/* FEATURE BADGES GRID */}
              <div style={styles.heroFeatureBadges}>
                <div style={{ ...styles.heroFeatureBadge, borderColor: "#1976D2", color: "#0D47A1" }}>
                  <FiShield style={{ color: "#1976D2", marginRight: 6 }} /> Secure Records
                </div>
                <div style={{ ...styles.heroFeatureBadge, borderColor: "#8E24AA", color: "#4A148C" }}>
                  <FiCpu style={{ color: "#8E24AA", marginRight: 6 }} /> AI Assisted
                </div>
                <div style={{ ...styles.heroFeatureBadge, borderColor: "#ED6C02", color: "#E65100" }}>
                  <FiWifiOff style={{ color: "#ED6C02", marginRight: 6 }} /> Offline Support
                </div>
                <div style={{ ...styles.heroFeatureBadge, borderColor: "#2E7D32", color: "#1B5E20" }}>
                  <FiHome style={{ color: "#2E7D32", marginRight: 6 }} /> Home Visits
                </div>
                <div style={{ ...styles.heroFeatureBadge, borderColor: "#E91E63", color: "#880E4F" }}>
                  <FiActivity style={{ color: "#E91E63", marginRight: 6 }} /> Follow-up Tracking
                </div>
              </div>
            </div>

            {/* HERO RIGHT COLUMN - RURAL VILLAGE VECTOR SCENE & FLOATING CARDS */}
            <div style={styles.heroIllustrationCol}>
              <div style={styles.illustrationWrapper}>
                {/* FLOATING CARD 1: LIVE HEALTH DATA */}
                <div style={styles.floatingCardLive} className="float-animation">
                  <div style={styles.cardLiveIconBox}>
                    <FiActivity style={{ color: "#E91E63", fontSize: 20 }} />
                  </div>
                  <div>
                    <div style={styles.cardLiveTitle}>Live Health Data</div>
                    <div style={styles.cardLiveSub}>Vitals & ANC Records Active</div>
                  </div>
                </div>

                {/* FLOATING CARD 2: OFFLINE SYNC */}
                <div style={styles.floatingCardSync} className="float-animation-reverse">
                  <div style={styles.cardSyncIconBox}>
                    <FiWifiOff style={{ color: "#ED6C02", fontSize: 18 }} />
                  </div>
                  <div>
                    <div style={styles.cardSyncTitle}>Offline Sync</div>
                    <div style={styles.cardSyncSub}>Ready to synchronize</div>
                  </div>
                </div>

                {/* SVG ILLUSTRATION SCENE */}
                <svg
                  style={styles.heroVectorSvg}
                  viewBox="0 0 540 420"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#E0F7FA" />
                      <stop offset="100%" stopColor="#F4F8FC" />
                    </linearGradient>
                    <linearGradient id="sunGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFF9C4" />
                      <stop offset="100%" stopColor="#FFF176" />
                    </linearGradient>
                    <linearGradient id="hillBack" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#A5D6A7" />
                      <stop offset="100%" stopColor="#81C784" />
                    </linearGradient>
                    <linearGradient id="hillFront" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#66BB6A" />
                      <stop offset="100%" stopColor="#388E3C" />
                    </linearGradient>
                    <linearGradient id="clinicWall" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#E3F2FD" />
                    </linearGradient>
                    <linearGradient id="vestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1976D2" />
                      <stop offset="100%" stopColor="#0D47A1" />
                    </linearGradient>
                    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
                      <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0D47A1" floodOpacity="0.12" />
                    </filter>
                  </defs>

                  <rect width="540" height="420" rx="24" fill="url(#skyGrad)" />
                  <circle cx="440" cy="80" r="45" fill="url(#sunGlow)" opacity="0.8" />
                  <circle cx="440" cy="80" r="70" fill="#FFF9C4" opacity="0.3" />

                  <path d="M0 260 Q140 180 300 230 T540 200 L540 420 L0 420 Z" fill="url(#hillBack)" />
                  <path d="M0 310 Q200 240 380 290 T540 270 L540 420 L0 420 Z" fill="url(#hillFront)" />

                  <g transform="translate(40, 220)">
                    <circle cx="20" cy="20" r="22" fill="#2E7D32" />
                    <circle cx="35" cy="15" r="18" fill="#388E3C" />
                    <rect x="23" y="38" width="6" height="24" fill="#4E342E" rx="2" />
                  </g>
                  <g transform="translate(470, 240)">
                    <circle cx="20" cy="20" r="20" fill="#2E7D32" />
                    <rect x="18" y="36" width="5" height="20" fill="#4E342E" rx="2" />
                  </g>

                  {/* VILLAGE HOUSES */}
                  <g transform="translate(110, 240)">
                    <rect x="0" y="20" width="45" height="30" fill="#FFF8E1" rx="3" />
                    <path d="M-5 20 L22.5 0 L50 20 Z" fill="#FF7043" />
                    <rect x="16" y="32" width="12" height="18" fill="#5D4037" rx="1" />
                  </g>

                  {/* HEALTH & WELLNESS CENTRE BUILDING */}
                  <g transform="translate(290, 180)">
                    <rect x="0" y="30" width="130" height="85" rx="8" fill="url(#clinicWall)" stroke="#BBDEFB" strokeWidth="2" />
                    <path d="M-10,35 L65,-10 L140,35 Z" fill="#1565C0" />
                    <circle cx="65" cy="15" r="14" fill="#FFFFFF" />
                    <rect x="58" y="13" width="14" height="4" rx="1" fill="#D32F2F" />
                    <rect x="63" y="8" width="4" height="14" rx="1" fill="#D32F2F" />
                    <rect x="50" y="65" width="30" height="50" rx="2" fill="#0D47A1" />
                    <rect x="15" y="50" width="22" height="22" rx="3" fill="#E3F2FD" stroke="#90CAF9" />
                    <rect x="93" y="50" width="22" height="22" rx="3" fill="#E3F2FD" stroke="#90CAF9" />
                    <text x="65" y="48" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0D47A1">
                      HEALTH & WELLNESS CENTRE
                    </text>
                  </g>

                  {/* ASHA WORKER WITH DIGITAL TABLET */}
                  <g transform="translate(190, 160)">
                    <circle cx="35" cy="25" r="18" fill="#4E342E" />
                    <circle cx="35" cy="22" r="15" fill="#FFCC80" />
                    <path d="M22 22 Q35 12 48 22" fill="#3E2723" />
                    <path d="M12,50 L58,50 L52,110 L18,110 Z" fill="url(#vestGrad)" />
                    <path d="M24,50 L38,110 L30,110 Z" fill="#E91E63" />
                    <text x="35" y="75" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#FFFFFF">
                      ASHA
                    </text>
                    <rect x="36" y="60" width="30" height="42" rx="4" fill="#FFFFFF" stroke="#1565C0" strokeWidth="2" />
                    <rect x="39" y="64" width="24" height="30" rx="2" fill="#0D47A1" />
                    <line x1="43" y1="72" x2="59" y2="72" stroke="#4DD0E1" strokeWidth="2" strokeLinecap="round" />
                    <line x1="43" y1="78" x2="55" y2="78" stroke="#81C784" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="45" cy="85" r="3" fill="#81C784" />
                  </g>

                  {/* RURAL PATIENT / MOTHER & CHILD */}
                  <g transform="translate(90, 220)">
                    <circle cx="25" cy="22" r="14" fill="#FFCC80" />
                    <path d="M12,22 Q25,12 38,22" fill="#212121" />
                    <path d="M5,42 C5,28 45,28 45,42 L45,90 L5,90 Z" fill="#C2185B" />
                    <circle cx="32" cy="48" r="8" fill="#FFE0B2" />
                    <ellipse cx="34" cy="58" rx="8" ry="12" fill="#E1BEE7" />
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* REAL-TIME STATISTICS SECTION */}
        <section id="statistics" style={styles.statsSection} className="animate-slide-up">
          <div style={styles.sectionHeader}>
            <div style={styles.sectionBadgeBlue}>
              <FiDatabase style={{ marginRight: 6 }} /> Real Backend Data • MongoDB
            </div>
            <h2 style={styles.sectionTitle}>Real-Time Sub-Center Operational Metrics</h2>
            <p style={styles.sectionSubtitle}>
              Dynamic statistics fetched directly from active patient & healthcare database records
            </p>
          </div>

          <div style={styles.statsGrid}>
            {/* Total Patients -> Blue */}
            <div style={{ ...styles.statCard, borderTop: "4px solid #1976D2" }} className="glass-card hover-lift">
              <div style={{ ...styles.statIconBox, backgroundColor: "#E3F2FD" }}>
                <FiUsers style={{ color: "#1976D2", fontSize: 24 }} />
              </div>
              <div style={{ ...styles.statCount, color: "#1976D2" }}>
                {loadingStats ? "..." : (stats.totalPatients > 0 ? stats.totalPatients : "0")}
              </div>
              <div style={styles.statLabel}>Total Patients</div>
              <div style={styles.statSub}>Registered village roster</div>
            </div>

            {/* Registered Mothers -> Pink */}
            <div style={{ ...styles.statCard, borderTop: "4px solid #E91E63" }} className="glass-card hover-lift">
              <div style={{ ...styles.statIconBox, backgroundColor: "#FCE4EC" }}>
                <FiHeart style={{ color: "#E91E63", fontSize: 24 }} />
              </div>
              <div style={{ ...styles.statCount, color: "#E91E63" }}>
                {loadingStats ? "..." : (stats.registeredMothers > 0 ? stats.registeredMothers : "0")}
              </div>
              <div style={styles.statLabel}>Registered Mothers</div>
              <div style={styles.statSub}>Pregnancy & ANC records</div>
            </div>

            {/* Children -> Green */}
            <div style={{ ...styles.statCard, borderTop: "4px solid #2E7D32" }} className="glass-card hover-lift">
              <div style={{ ...styles.statIconBox, backgroundColor: "#E8F5E9" }}>
                <FiSmile style={{ color: "#2E7D32", fontSize: 24 }} />
              </div>
              <div style={{ ...styles.statCount, color: "#2E7D32" }}>
                {loadingStats ? "..." : (stats.registeredChildren > 0 ? stats.registeredChildren : "0")}
              </div>
              <div style={styles.statLabel}>Children</div>
              <div style={styles.statSub}>Pediatric growth roster (0-5y)</div>
            </div>

            {/* Home Visits -> Orange */}
            <div style={{ ...styles.statCard, borderTop: "4px solid #ED6C02" }} className="glass-card hover-lift">
              <div style={{ ...styles.statIconBox, backgroundColor: "#FFF3E0" }}>
                <FiHome style={{ color: "#ED6C02", fontSize: 24 }} />
              </div>
              <div style={{ ...styles.statCount, color: "#ED6C02" }}>
                {loadingStats ? "..." : (stats.homeVisitsCompleted > 0 ? stats.homeVisitsCompleted : "0")}
              </div>
              <div style={styles.statLabel}>Home Visits</div>
              <div style={styles.statSub}>Doorstep field visits</div>
            </div>

            {/* Follow-ups -> Purple */}
            <div style={{ ...styles.statCard, borderTop: "4px solid #8E24AA" }} className="glass-card hover-lift">
              <div style={{ ...styles.statIconBox, backgroundColor: "#F3E5F5" }}>
                <FiActivity style={{ color: "#8E24AA", fontSize: 24 }} />
              </div>
              <div style={{ ...styles.statCount, color: "#8E24AA" }}>
                {loadingStats ? "..." : (stats.followupsScheduled > 0 ? stats.followupsScheduled : "0")}
              </div>
              <div style={styles.statLabel}>Follow-ups</div>
              <div style={styles.statSub}>Active doorstep reviews due</div>
            </div>
          </div>
        </section>

        {/* HEALTHCARE MODULE SECTION */}
        <section id="features" style={styles.featuresSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionBadgeGreen}>
              <FiLayers style={{ marginRight: 6 }} /> Modern Modular Architecture
            </div>
            <h2 style={styles.sectionTitle}>Complete Rural Healthcare Management</h2>
            <p style={styles.sectionSubtitle}>
              Everything an ASHA worker needs in one digital platform.
            </p>
          </div>

          <div style={styles.modulesGrid}>
            {modulesList.map((mod, idx) => (
              <div
                key={idx}
                style={{
                  ...styles.moduleCard,
                  borderTop: `4px solid ${mod.themeColor}`,
                }}
                className="glass-card hover-lift"
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                    <div style={{ ...styles.modIconBox, backgroundColor: mod.bgLight }}>
                      {mod.icon}
                    </div>
                    <span style={{ ...styles.modBadge, backgroundColor: mod.bgLight, color: mod.themeColor }}>
                      {mod.badgeText}
                    </span>
                  </div>

                  <h3 style={{ ...styles.modTitle, color: mod.themeColor }}>{mod.title}</h3>
                  <p style={styles.modDesc}>{mod.desc}</p>

                  {/* MINI TAGS */}
                  <div style={styles.modTagsRow}>
                    {mod.tags.map((t, i) => (
                      <span key={i} style={styles.modTagPill}>✓ {t}</span>
                    ))}
                  </div>
                </div>

                <button
                  style={{ ...styles.exploreBtn, color: mod.themeColor }}
                  onClick={() => navigate(mod.route)}
                >
                  Explore Module →
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* COLORFUL HOME VISITS SECTION */}
        <section style={styles.homeVisitsSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionBadgeOrange}>
              <FiHome style={{ marginRight: 6 }} /> Doorstep Field Care Workflow
            </div>
            <h2 style={{ ...styles.sectionTitle, color: "#E65100" }}>Healthcare Beyond the Clinic</h2>
            <p style={styles.sectionSubtitle}>
              Track patient care directly from the field with digital doorstep visit recording.
            </p>
          </div>

          {/* HORIZONTAL CONNECTED WORKFLOW PIPELINE */}
          <div style={styles.workflowPipeline}>
            <div style={styles.workflowNode}>
              <div style={{ ...styles.nodeIconCircle, backgroundColor: "#FFF3E0", borderColor: "#ED6C02" }}>
                <FiHome style={{ color: "#ED6C02", fontSize: 22 }} />
              </div>
              <span style={styles.nodeTitle}>🏠 Home Visit</span>
              <span style={styles.nodeSub}>Field Visit Log</span>
            </div>

            <div style={styles.workflowArrow}>→</div>

            <div style={styles.workflowNode}>
              <div style={{ ...styles.nodeIconCircle, backgroundColor: "#E3F2FD", borderColor: "#1976D2" }}>
                <FiUsers style={{ color: "#1976D2", fontSize: 22 }} />
              </div>
              <span style={styles.nodeTitle}>👤 Patient Assessment</span>
              <span style={styles.nodeSub}>Identify Patient</span>
            </div>

            <div style={styles.workflowArrow}>→</div>

            <div style={styles.workflowNode}>
              <div style={{ ...styles.nodeIconCircle, backgroundColor: "#FCE4EC", borderColor: "#E91E63" }}>
                <FiActivity style={{ color: "#E91E63", fontSize: 22 }} />
              </div>
              <span style={styles.nodeTitle}>❤️ Vital Measurements</span>
              <span style={styles.nodeSub}>BP, Hb, Pulse</span>
            </div>

            <div style={styles.workflowArrow}>→</div>

            <div style={styles.workflowNode}>
              <div style={{ ...styles.nodeIconCircle, backgroundColor: "#E8F5E9", borderColor: "#2E7D32" }}>
                <FiCheckSquare style={{ color: "#2E7D32", fontSize: 22 }} />
              </div>
              <span style={styles.nodeTitle}>💊 Medication Adherence</span>
              <span style={styles.nodeSub}>IFA / Med Check</span>
            </div>

            <div style={styles.workflowArrow}>→</div>

            <div style={styles.workflowNode}>
              <div style={{ ...styles.nodeIconCircle, backgroundColor: "#F3E5F5", borderColor: "#8E24AA" }}>
                <FiCalendar style={{ color: "#8E24AA", fontSize: 22 }} />
              </div>
              <span style={styles.nodeTitle}>📅 Follow-up</span>
              <span style={styles.nodeSub}>Schedule Review</span>
            </div>

            <div style={styles.workflowArrow}>→</div>

            <div style={styles.workflowNode}>
              <div style={{ ...styles.nodeIconCircle, backgroundColor: "#E0F7FA", borderColor: "#00ACC1" }}>
                <FiDatabase style={{ color: "#00ACC1", fontSize: 22 }} />
              </div>
              <span style={styles.nodeTitle}>📊 EHR Update</span>
              <span style={styles.nodeSub}>Sync to Database</span>
            </div>
          </div>

          <div style={styles.visitDetailsGrid}>
            <div style={styles.visitInfoCard}>
              <h4 style={styles.visitInfoTitle}>ASHA Field Workers Can Record:</h4>
              <ul style={styles.visitInfoList}>
                <li><FiCheckCircle style={{ color: "#ED6C02", marginRight: 8 }} /> <strong>Visit Date & Time:</strong> Automatic timestamping for field audit</li>
                <li><FiCheckCircle style={{ color: "#ED6C02", marginRight: 8 }} /> <strong>Patient Identification:</strong> RCH ID & village demographic link</li>
                <li><FiCheckCircle style={{ color: "#ED6C02", marginRight: 8 }} /> <strong>Reason for Visit:</strong> ANC checkup, PNC care, growth check, chronic review</li>
                <li><FiCheckCircle style={{ color: "#ED6C02", marginRight: 8 }} /> <strong>Symptoms Observed:</strong> Fever, edema, fatigue, cough, dizziness</li>
                <li><FiCheckCircle style={{ color: "#ED6C02", marginRight: 8 }} /> <strong>Vital Measurements:</strong> Systolic/Diastolic BP, Pulse, Hb, Temp</li>
                <li><FiCheckCircle style={{ color: "#ED6C02", marginRight: 8 }} /> <strong>Medication Adherence:</strong> Iron Folic Acid, Calcium, prescribed drugs</li>
                <li><FiCheckCircle style={{ color: "#ED6C02", marginRight: 8 }} /> <strong>General Observations & Next Date:</strong> Scheduled doorstep follow-up date</li>
              </ul>

              <button style={styles.visitActionBtn} onClick={() => navigate("/home-visits")}>
                Go to Home Visits & Follow-up Module →
              </button>
            </div>
          </div>
        </section>

        {/* OFFLINE-FIRST SECTION */}
        <section style={styles.offlineContainer}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionBadgePurple}>
              <FiWifiOff style={{ marginRight: 6 }} /> Uninterrupted Rural Connectivity
            </div>
            <h2 style={{ ...styles.sectionTitle, color: "#FFFFFF" }}>Built for Low-Connectivity Areas</h2>
            <p style={{ ...styles.sectionSubtitle, color: "#E0E0E0" }}>
              Work seamless in distant villages. Patient records save locally and automatically sync when cellular or Wi-Fi connectivity restores.
            </p>
          </div>

          <div style={styles.offlineStepsRow}>
            <div style={styles.offlineStepCard}>
              <div style={styles.offlineStepIcon}><FiSmartphone style={{ color: "#80DEEA" }} /></div>
              <h4 style={styles.offlineStepTitle}>📱 Record Offline</h4>
              <p style={styles.offlineStepDesc}>Log patient ANC, visits, and child details without active internet.</p>
            </div>

            <div style={styles.offlineStepArrow}>➔</div>

            <div style={styles.offlineStepCard}>
              <div style={styles.offlineStepIcon}><FiDatabase style={{ color: "#81C784" }} /></div>
              <h4 style={styles.offlineStepTitle}>💾 Save Locally</h4>
              <p style={styles.offlineStepDesc}>Stored in encrypted local device cache storage safely.</p>
            </div>

            <div style={styles.offlineStepArrow}>➔</div>

            <div style={styles.offlineStepCard}>
              <div style={styles.offlineStepIcon}><FiZap style={{ color: "#FFD54F" }} /></div>
              <h4 style={styles.offlineStepTitle}>📡 Connection Restored</h4>
              <p style={styles.offlineStepDesc}>Network state is automatically detected upon returning to signal.</p>
            </div>

            <div style={styles.offlineStepArrow}>➔</div>

            <div style={styles.offlineStepCard}>
              <div style={styles.offlineStepIcon}><FiCloud style={{ color: "#FF8A65" }} /></div>
              <h4 style={styles.offlineStepTitle}>☁ Synchronize</h4>
              <p style={styles.offlineStepDesc}>Background engine syncs queued records directly to MongoDB.</p>
            </div>

            <div style={styles.offlineStepArrow}>➔</div>

            <div style={styles.offlineStepCard}>
              <div style={styles.offlineStepIcon}><FiCheckCircle style={{ color: "#B388FF" }} /></div>
              <h4 style={styles.offlineStepTitle}>✅ EHR Updated</h4>
              <p style={styles.offlineStepDesc}>Updated health records available across the entire sub-center EHR.</p>
            </div>
          </div>
        </section>

        {/* AI HEALTH RISK SECTION */}
        <section style={styles.aiContainer}>
          <div style={styles.aiContentGrid}>
            <div>
              <div style={styles.aiBadgeTag}>
                <FiCpu style={{ marginRight: 6 }} /> AI Decision Support Engine
              </div>
              <h2 style={styles.aiHeading}>AI-Assisted Health Risk Screening</h2>
              <p style={styles.aiText}>
                The AI risk engine assists ASHA workers by evaluating patient vitals, gestational age, symptoms, and medical history to highlight potential high-risk cases for medical officer review.
              </p>

              {/* DISCLAIMER BOX */}
              <div style={styles.aiDisclaimerCard}>
                <FiShield style={{ color: "#8E24AA", fontSize: 22, flexShrink: 0 }} />
                <span style={{ fontSize: 13, color: "#4A148C", fontWeight: 600, lineHeight: 1.4 }}>
                  <strong>Decision-Support Assistance:</strong> AI provides clinical screening and risk indicators to assist field workers. It does not replace medical professional judgment or clinical diagnosis.
                </span>
              </div>

              <button style={styles.aiExploreBtn} onClick={() => navigate("/ai-health-prediction")}>
                Explore AI Health Risk →
              </button>
            </div>

            {/* AI PIPELINE CARDS */}
            <div style={styles.aiPipelineBox}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: "#4A148C", margin: "0 0 14px 0" }}>
                AI Screening Pipeline
              </h4>

              <div style={styles.aiPipelineSteps}>
                <div style={styles.aiPipelineStep}>
                  <span style={{ fontWeight: 800, color: "#8E24AA" }}>1. Patient Data</span>
                  <span style={{ fontSize: 12, color: "#546E7A" }}>Vitals, Trimester, Symptoms</span>
                </div>
                <div style={styles.aiStepArrow}>↓</div>

                <div style={styles.aiPipelineStep}>
                  <span style={{ fontWeight: 800, color: "#8E24AA" }}>2. AI Risk Model</span>
                  <span style={{ fontSize: 12, color: "#546E7A" }}>ML Symptom & Risk Scoring</span>
                </div>
                <div style={styles.aiStepArrow}>↓</div>

                <div style={styles.aiPipelineStep}>
                  <span style={{ fontWeight: 800, color: "#8E24AA" }}>3. Risk Stratification</span>
                  <span style={{ fontSize: 12, color: "#546E7A" }}>High / Medium / Low Categories</span>
                </div>
                <div style={styles.aiStepArrow}>↓</div>

                <div style={styles.aiPipelineStep}>
                  <span style={{ fontWeight: 800, color: "#8E24AA" }}>4. ASHA Decision Support</span>
                  <span style={{ fontSize: 12, color: "#546E7A" }}>Doorstep Review or PHC Referral</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES GRID SECTION */}
        <section style={styles.featuresGridSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionBadgeBlue}>
              <FiZap style={{ marginRight: 6 }} /> Integrated Digital Tools
            </div>
            <h2 style={styles.sectionTitle}>Engineered for Modern Field Operations</h2>
            <p style={styles.sectionSubtitle}>
              A comprehensive set of digital tools tailored for rural sub-centers
            </p>
          </div>

          <div style={styles.miniCardsGrid}>
            {featureCards.map((c, i) => (
              <div
                key={i}
                style={{
                  ...styles.miniCard,
                  borderTop: `3px solid ${c.accent}`,
                }}
                className="glass-card hover-lift"
              >
                <div style={{ ...styles.miniIconBox, backgroundColor: c.bg }}>{c.icon}</div>
                <h4 style={{ ...styles.miniTitle, color: c.accent }}>{c.title}</h4>
              </div>
            ))}
          </div>
        </section>

        {/* ABOUT PLATFORM SECTION */}
        <section id="about-platform" style={styles.aboutSection}>
          <div style={styles.aboutGrid}>
            <div style={styles.aboutIllustrationBox}>
              <div style={styles.aboutBadgeTag}>Platform Overview</div>
              <h3 style={{ fontSize: 24, fontWeight: 800, color: "#0D47A1", margin: "0 0 12px 0" }}>
                Empowering Accredited Social Health Activists
              </h3>
              <p style={{ fontSize: 14, color: "#455A64", lineHeight: 1.6, margin: 0 }}>
                ASHA EHR Companion is a digital healthcare management platform designed to support ASHA workers in maintaining patient records, monitoring maternal and child health, tracking vaccinations, and conducting field doorstep visits.
              </p>
            </div>

            <div style={styles.aboutModulesCard}>
              <h4 style={{ fontSize: 16, fontWeight: 800, color: "#0D47A1", margin: "0 0 14px 0" }}>
                Implemented Platform Modules:
              </h4>

              <div style={styles.aboutPillsGrid}>
                <div style={styles.aboutPill}>✓ Patient Management</div>
                <div style={styles.aboutPill}>✓ Maternal Health & ANC</div>
                <div style={styles.aboutPill}>✓ Child Growth & Nutrition</div>
                <div style={styles.aboutPill}>✓ Immunization Roster</div>
                <div style={styles.aboutPill}>✓ Home Visits & Follow-up</div>
                <div style={styles.aboutPill}>✓ AI Health Risk Screening</div>
                <div style={styles.aboutPill}>✓ Reports & CSV Exports</div>
                <div style={styles.aboutPill}>✓ Offline Synchronization</div>
              </div>
            </div>
          </div>
        </section>

        {/* TECHNOLOGY BEHIND THE PLATFORM SECTION */}
        <section id="project-info" style={styles.projectSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionBadgeGreen}>
              <FiCode style={{ marginRight: 6 }} /> Engineering Showcase
            </div>
            <h2 style={styles.sectionTitle}>Technology Behind the Platform</h2>
            <p style={styles.sectionSubtitle}>
              Built using modern web standards as a Final Year Engineering Project
            </p>
          </div>

          <div style={styles.techCardsGrid}>
            <div style={{ ...styles.techCard, borderTop: "4px solid #61DAFB" }}>
              <div style={{ ...styles.techIconBox, backgroundColor: "#E0F7FA" }}>
                <FiCode style={{ color: "#00ACC1", fontSize: 22 }} />
              </div>
              <h4 style={styles.techCardTitle}>React</h4>
              <p style={styles.techCardDesc}>Single Page Application framework with responsive CSS styling & React Router navigation.</p>
            </div>

            <div style={{ ...styles.techCard, borderTop: "4px solid #009688" }}>
              <div style={{ ...styles.techIconBox, backgroundColor: "#E0F2F1" }}>
                <FiServer style={{ color: "#009688", fontSize: 22 }} />
              </div>
              <h4 style={styles.techCardTitle}>FastAPI</h4>
              <p style={styles.techCardDesc}>Python REST backend delivering fast JSON APIs, aggregation pipelines, and authentication.</p>
            </div>

            <div style={{ ...styles.techCard, borderTop: "4px solid #4DB33D" }}>
              <div style={{ ...styles.techIconBox, backgroundColor: "#E8F5E9" }}>
                <FiDatabase style={{ color: "#2E7D32", fontSize: 22 }} />
              </div>
              <h4 style={styles.techCardTitle}>MongoDB</h4>
              <p style={styles.techCardDesc}>Flexible document database storing patient records, ANC visits, vaccinations, and home visits.</p>
            </div>

            <div style={{ ...styles.techCard, borderTop: "4px solid #8E24AA" }}>
              <div style={{ ...styles.techIconBox, backgroundColor: "#F3E5F5" }}>
                <FiCpu style={{ color: "#8E24AA", fontSize: 22 }} />
              </div>
              <h4 style={styles.techCardTitle}>AI/ML Risk Scoring</h4>
              <p style={styles.techCardDesc}>Clinical decision-support algorithms prioritizing high-risk cases for medical officers.</p>
            </div>

            <div style={{ ...styles.techCard, borderTop: "4px solid #1565C0" }}>
              <div style={{ ...styles.techIconBox, backgroundColor: "#E3F2FD" }}>
                <FiLock style={{ color: "#1565C0", fontSize: 22 }} />
              </div>
              <h4 style={styles.techCardTitle}>JWT Authentication</h4>
              <p style={styles.techCardDesc}>Secure token-based user authentication protecting worker and admin sessions.</p>
            </div>

            <div style={{ ...styles.techCard, borderTop: "4px solid #ED6C02" }}>
              <div style={{ ...styles.techIconBox, backgroundColor: "#FFF3E0" }}>
                <FiRefreshCw style={{ color: "#ED6C02", fontSize: 22 }} />
              </div>
              <h4 style={styles.techCardTitle}>Offline Synchronization</h4>
              <p style={styles.techCardDesc}>Background sync queue engine enabling uninterrupted offline data entry in low-network areas.</p>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <Footer onOpenHelp={() => setShowHelpModal(true)} />
    </div>
  );
}

const styles = {
  pageWrapper: {
    minHeight: "100vh",
    backgroundColor: "#F4F8FC",
    background: "linear-gradient(135deg, #F4F8FC 0%, #EBF3FA 50%, #E3EDF7 100%)",
    color: "#1A2533",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    overflowX: "hidden",
  },

  /* HEADER */
  headerBar: {
    position: "sticky",
    top: 0,
    zIndex: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderBottom: "1px solid rgba(227, 242, 253, 0.8)",
    boxShadow: "0 4px 20px rgba(13, 71, 161, 0.06)",
  },
  headerInner: {
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "12px 32px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },
  brandGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    cursor: "pointer",
  },
  headerLogo: {
    height: "44px",
    width: "auto",
    objectFit: "contain",
  },
  brandTitleGroup: {
    display: "flex",
    flexDirection: "column",
  },
  headerBrandTitle: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
    lineHeight: "1.1",
    letterSpacing: "-0.4px",
  },
  headerBrandSub: {
    fontSize: "11px",
    color: "#2E7D32",
    fontWeight: "700",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
  },
  navItem: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#37474F",
    cursor: "pointer",
    padding: "6px 2px",
    position: "relative",
    transition: "color 0.2s ease",
  },
  navItemActive: {
    color: "#0D47A1",
    fontWeight: "800",
    borderBottom: "3px solid #1976D2",
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  helpBtn: {
    padding: "8px 16px",
    borderRadius: "12px",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "13px",
    fontWeight: "700",
    border: "1px solid #BBDEFB",
    display: "inline-flex",
    alignItems: "center",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  headerSignInBtn: {
    padding: "10px 20px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg, #1976D2 0%, #7B1FA2 100%)",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    boxShadow: "0 4px 14px rgba(123, 31, 162, 0.25)",
    transition: "all 0.2s ease",
  },
  mobileMenuToggleBtn: {
    display: "none",
    background: "none",
    border: "none",
    fontSize: "24px",
    color: "#0D47A1",
    cursor: "pointer",
  },
  mobileMenuDropdown: {
    backgroundColor: "#FFFFFF",
    padding: "14px 24px",
    borderTop: "1px solid #ECEFF1",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  mobileNavItem: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    cursor: "pointer",
  },

  /* MODAL */
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(13, 71, 161, 0.45)",
    backdropFilter: "blur(6px)",
    zIndex: 10000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    maxWidth: "780px",
    width: "100%",
    boxShadow: "0 20px 50px rgba(13, 71, 161, 0.25)",
    overflow: "hidden",
    animation: "fadeIn 0.25s ease-out",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#0D47A1",
    color: "#FFFFFF",
    padding: "18px 24px",
  },
  modalIconBox: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: "17px",
    fontWeight: "800",
    margin: 0,
  },
  modalSub: {
    fontSize: "12px",
    color: "#E3F2FD",
    margin: 0,
  },
  modalCloseBtn: {
    background: "none",
    border: "none",
    color: "#FFFFFF",
    fontSize: "22px",
    cursor: "pointer",
  },
  modalBody: {
    padding: "24px",
    maxHeight: "65vh",
    overflowY: "auto",
  },
  helpGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },
  helpCard: {
    backgroundColor: "#F4F8FC",
    padding: "16px",
    borderRadius: "12px",
    border: "1px solid #E3F2FD",
  },
  helpCardTitle: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 6px 0",
  },
  helpCardText: {
    fontSize: "12.5px",
    color: "#455A64",
    margin: 0,
    lineHeight: "1.45",
  },
  modalFooter: {
    padding: "16px 24px",
    backgroundColor: "#F4F8FC",
    borderTop: "1px solid #ECEFF1",
    display: "flex",
    justifyContent: "flex-end",
  },
  modalGotItBtn: {
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    padding: "10px 20px",
    fontSize: "13.5px",
    fontWeight: "800",
    cursor: "pointer",
  },

  /* MAIN CONTAINER */
  mainContainer: {
    maxWidth: "1400px",
    width: "100%",
    margin: "0 auto",
    padding: "40px 32px 20px 32px",
    boxSizing: "border-box",
    flex: 1,
  },

  /* HERO SECTION */
  heroSection: {
    position: "relative",
    marginBottom: "60px",
    background: "linear-gradient(135deg, #E3F2FD 0%, #E0F7FA 30%, #E8F5E9 65%, #F3E5F5 100%)",
    borderRadius: "28px",
    padding: "48px 48px",
    boxShadow: "0 16px 40px rgba(25, 118, 210, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.9)",
  },
  heroGlowSpot1: {
    position: "absolute",
    top: "-60px",
    right: "-40px",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(25, 118, 210, 0.12) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
  },
  heroGlowSpot2: {
    position: "absolute",
    bottom: "-60px",
    left: "-40px",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(142, 36, 170, 0.1) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
  },
  heroGlowSpot3: {
    position: "absolute",
    top: "30%",
    left: "40%",
    width: "300px",
    height: "300px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(46, 125, 50, 0.08) 0%, rgba(255,255,255,0) 70%)",
    pointerEvents: "none",
  },
  heroContentGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: "40px",
    alignItems: "center",
  },
  heroTextCol: {
    display: "flex",
    flexDirection: "column",
  },
  topBadgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "16px",
    flexWrap: "wrap",
  },
  heroBadge: {
    backgroundColor: "#E3F2FD",
    color: "#0D47A1",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid #BBDEFB",
  },
  offlineBadge: {
    backgroundColor: "#FFF3E0",
    color: "#E65100",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid #FFE0B2",
  },
  welcomeTitle: {
    fontSize: "38px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 16px 0",
    letterSpacing: "-0.8px",
    lineHeight: "1.25",
  },
  multiGradientTitle: {
    background: "linear-gradient(90deg, #1565C0 0%, #8E24AA 50%, #2E7D32 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  welcomeDescription: {
    fontSize: "15px",
    color: "#37474F",
    lineHeight: "1.65",
    margin: "0 0 28px 0",
    fontWeight: "500",
  },
  actionBtnGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    marginBottom: "28px",
    flexWrap: "wrap",
  },
  primaryBtn: {
    padding: "16px 32px",
    borderRadius: "16px",
    border: "none",
    background: "linear-gradient(135deg, #1976D2 0%, #7B1FA2 100%)",
    color: "#FFFFFF",
    fontSize: "15px",
    fontWeight: "800",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 25px rgba(123, 31, 162, 0.3)",
    transition: "all 0.25s ease",
  },
  secondaryBtn: {
    padding: "16px 28px",
    borderRadius: "16px",
    border: "2px solid #1976D2",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontSize: "15px",
    fontWeight: "800",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease",
  },
  heroFeatureBadges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    paddingTop: "16px",
    borderTop: "1px solid rgba(255, 255, 255, 0.8)",
  },
  heroFeatureBadge: {
    backgroundColor: "#FFFFFF",
    padding: "6px 12px",
    borderRadius: "12px",
    fontSize: "12px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center",
    border: "1px solid",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  },

  /* HERO RIGHT COLUMN - VECTOR & FLOATING CARDS */
  heroIllustrationCol: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  illustrationWrapper: {
    position: "relative",
    width: "100%",
    maxWidth: "520px",
    borderRadius: "24px",
    overflow: "hidden",
    boxShadow: "0 14px 35px rgba(25, 118, 210, 0.12)",
    border: "1px solid rgba(255, 255, 255, 0.9)",
  },
  heroVectorSvg: {
    width: "100%",
    height: "auto",
    display: "block",
  },
  floatingCardLive: {
    position: "absolute",
    top: "16px",
    left: "16px",
    zIndex: 10,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderRadius: "16px",
    padding: "10px 14px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "1px solid rgba(255, 255, 255, 0.9)",
    boxShadow: "0 10px 25px rgba(233, 30, 99, 0.15)",
  },
  cardLiveIconBox: {
    width: "32px",
    height: "32px",
    borderRadius: "10px",
    backgroundColor: "#FCE4EC",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardLiveTitle: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#C2185B",
    lineHeight: "1.2",
  },
  cardLiveSub: {
    fontSize: "10px",
    color: "#546E7A",
    fontWeight: "600",
  },
  floatingCardSync: {
    position: "absolute",
    bottom: "20px",
    right: "16px",
    zIndex: 10,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    backdropFilter: "blur(16px)",
    WebkitBackdropFilter: "blur(16px)",
    borderRadius: "16px",
    padding: "10px 14px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    border: "1px solid rgba(255, 255, 255, 0.9)",
    boxShadow: "0 10px 25px rgba(237, 108, 2, 0.15)",
  },
  cardSyncIconBox: {
    width: "32px",
    height: "32px",
    borderRadius: "10px",
    backgroundColor: "#FFF3E0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardSyncTitle: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#E65100",
    lineHeight: "1.2",
  },
  cardSyncSub: {
    fontSize: "10px",
    color: "#546E7A",
    fontWeight: "600",
  },

  /* STATISTICS SECTION */
  statsSection: {
    marginBottom: "60px",
  },
  sectionHeader: {
    textAlign: "center",
    maxWidth: "750px",
    margin: "0 auto 32px auto",
  },
  sectionBadgeBlue: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 14px",
    borderRadius: "20px",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "12px",
    fontWeight: "800",
    marginBottom: "10px",
  },
  sectionBadgeGreen: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 14px",
    borderRadius: "20px",
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    fontSize: "12px",
    fontWeight: "800",
    marginBottom: "10px",
  },
  sectionBadgeOrange: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 14px",
    borderRadius: "20px",
    backgroundColor: "#FFF3E0",
    color: "#E65100",
    fontSize: "12px",
    fontWeight: "800",
    marginBottom: "10px",
  },
  sectionBadgePurple: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 14px",
    borderRadius: "20px",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    color: "#FFFFFF",
    fontSize: "12px",
    fontWeight: "800",
    marginBottom: "10px",
  },
  sectionTitle: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 8px 0",
    letterSpacing: "-0.5px",
  },
  sectionSubtitle: {
    fontSize: "14px",
    color: "#546E7A",
    margin: 0,
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "20px",
  },
  statCard: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "24px 20px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  statIconBox: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "10px",
  },
  statCount: {
    fontSize: "36px",
    fontWeight: "800",
    lineHeight: "1.1",
    marginBottom: "4px",
    letterSpacing: "-0.5px",
  },
  statLabel: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#37474F",
  },
  statSub: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
    marginTop: "2px",
  },

  /* MODULES SECTION */
  featuresSection: {
    marginBottom: "60px",
  },
  modulesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "20px",
  },
  moduleCard: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "24px 20px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  modIconBox: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modBadge: {
    fontSize: "11px",
    fontWeight: "800",
    padding: "4px 10px",
    borderRadius: "10px",
  },
  modTitle: {
    fontSize: "17px",
    fontWeight: "800",
    margin: "0 0 8px 0",
  },
  modDesc: {
    fontSize: "13px",
    color: "#546E7A",
    lineHeight: "1.5",
    margin: "0 0 14px 0",
    fontWeight: "500",
  },
  modTagsRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "16px",
  },
  modTagPill: {
    backgroundColor: "#F4F8FC",
    color: "#37474F",
    fontSize: "11px",
    fontWeight: "700",
    padding: "3px 8px",
    borderRadius: "6px",
    border: "1px solid #E3F2FD",
  },
  exploreBtn: {
    background: "none",
    border: "none",
    fontSize: "13.5px",
    fontWeight: "800",
    cursor: "pointer",
    padding: 0,
    textAlign: "left",
  },

  /* HOME VISITS SECTION */
  homeVisitsSection: {
    marginBottom: "60px",
    backgroundColor: "#FFFFFF",
    borderRadius: "24px",
    padding: "40px 36px",
    boxShadow: "0 12px 36px rgba(237, 108, 2, 0.08)",
    border: "1px solid #FFE0B2",
  },
  workflowPipeline: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    overflowX: "auto",
    padding: "20px 0",
    marginBottom: "28px",
  },
  workflowNode: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    minWidth: "120px",
  },
  nodeIconCircle: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid",
    marginBottom: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  },
  nodeTitle: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#37474F",
  },
  nodeSub: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
  },
  workflowArrow: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#ED6C02",
  },
  visitDetailsGrid: {
    display: "flex",
    flexDirection: "column",
  },
  visitInfoCard: {
    backgroundColor: "#FFF3E0",
    borderRadius: "18px",
    padding: "24px",
    border: "1px solid #FFE0B2",
  },
  visitInfoTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#E65100",
    margin: "0 0 14px 0",
  },
  visitInfoList: {
    listStyle: "none",
    padding: 0,
    margin: "0 0 20px 0",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "12px",
    fontSize: "13px",
    color: "#37474F",
  },
  visitActionBtn: {
    backgroundColor: "#ED6C02",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "14px",
    padding: "14px 28px",
    fontSize: "14px",
    fontWeight: "800",
    cursor: "pointer",
    boxShadow: "0 6px 18px rgba(237, 108, 2, 0.3)",
  },

  /* OFFLINE CONTAINER */
  offlineContainer: {
    marginBottom: "60px",
    background: "linear-gradient(135deg, #0A192F 0%, #1565C0 50%, #4A148C 100%)",
    borderRadius: "24px",
    padding: "40px 36px",
    color: "#FFFFFF",
    boxShadow: "0 14px 40px rgba(10, 25, 47, 0.3)",
  },
  offlineStepsRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    overflowX: "auto",
    paddingTop: "20px",
  },
  offlineStepCard: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: "16px",
    padding: "20px 16px",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    minWidth: "160px",
    flex: 1,
  },
  offlineStepIcon: {
    fontSize: "24px",
    marginBottom: "10px",
  },
  offlineStepTitle: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#FFFFFF",
    margin: "0 0 6px 0",
  },
  offlineStepDesc: {
    fontSize: "12px",
    color: "#E0E0E0",
    margin: 0,
    lineHeight: "1.4",
  },
  offlineStepArrow: {
    fontSize: "18px",
    color: "#80DEEA",
    fontWeight: "800",
  },

  /* AI SECTION */
  aiContainer: {
    marginBottom: "60px",
    backgroundColor: "#FFFFFF",
    borderRadius: "24px",
    padding: "40px 36px",
    border: "1px solid #F3E5F5",
    boxShadow: "0 12px 36px rgba(142, 36, 170, 0.08)",
  },
  aiContentGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "36px",
    alignItems: "center",
  },
  aiBadgeTag: {
    backgroundColor: "#F3E5F5",
    color: "#7B1FA2",
    padding: "4px 12px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "800",
    display: "inline-flex",
    alignItems: "center",
    marginBottom: "10px",
  },
  aiHeading: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#4A148C",
    margin: "0 0 12px 0",
  },
  aiText: {
    fontSize: "14.5px",
    color: "#37474F",
    lineHeight: "1.6",
    margin: "0 0 20px 0",
  },
  aiDisclaimerCard: {
    backgroundColor: "#F3E5F5",
    borderRadius: "14px",
    padding: "14px",
    display: "flex",
    gap: "12px",
    alignItems: "center",
    marginBottom: "20px",
    border: "1px solid #E1BEE7",
  },
  aiExploreBtn: {
    backgroundColor: "#8E24AA",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "14px",
    padding: "14px 28px",
    fontSize: "14px",
    fontWeight: "800",
    cursor: "pointer",
    boxShadow: "0 6px 18px rgba(142, 36, 170, 0.3)",
  },
  aiPipelineBox: {
    backgroundColor: "#F3E5F5",
    borderRadius: "18px",
    padding: "24px",
    border: "1px solid #E1BEE7",
  },
  aiPipelineSteps: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  aiPipelineStep: {
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    padding: "10px 14px",
    display: "flex",
    flexDirection: "column",
    border: "1px solid #CE93D8",
  },
  aiStepArrow: {
    textAlign: "center",
    color: "#8E24AA",
    fontWeight: "800",
  },

  /* MINI CARDS GRID */
  featuresGridSection: {
    marginBottom: "60px",
  },
  miniCardsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },
  miniCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "18px 16px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
  },
  miniIconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },
  miniTitle: {
    fontSize: "13.5px",
    fontWeight: "800",
    margin: 0,
  },

  /* ABOUT SECTION */
  aboutSection: {
    marginBottom: "60px",
  },
  aboutGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "28px",
  },
  aboutIllustrationBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    padding: "28px",
    border: "1px solid #E3F2FD",
    boxShadow: "0 6px 20px rgba(13, 71, 161, 0.05)",
  },
  aboutBadgeTag: {
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    padding: "4px 12px",
    borderRadius: "10px",
    fontSize: "11px",
    fontWeight: "800",
    display: "inline-block",
    marginBottom: "10px",
  },
  aboutModulesCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    padding: "28px",
    border: "1px solid #E3F2FD",
    boxShadow: "0 6px 20px rgba(13, 71, 161, 0.05)",
  },
  aboutPillsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "10px",
  },
  aboutPill: {
    backgroundColor: "#F4F8FC",
    color: "#0D47A1",
    padding: "10px 14px",
    borderRadius: "10px",
    fontSize: "12.5px",
    fontWeight: "700",
    border: "1px solid #E3F2FD",
  },

  /* TECH SECTION */
  projectSection: {
    marginBottom: "40px",
  },
  techCardsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "18px",
  },
  techCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "20px 16px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.04)",
  },
  techIconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "12px",
  },
  techCardTitle: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 6px 0",
  },
  techCardDesc: {
    fontSize: "12.5px",
    color: "#546E7A",
    margin: 0,
    lineHeight: "1.45",
  },
};

export default SplashScreen;
