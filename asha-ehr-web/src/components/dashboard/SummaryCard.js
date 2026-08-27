import React, { useState, useEffect } from "react";
import {
  FiUsers,
  FiCalendar,
  FiAlertTriangle,
  FiClock,
  FiCheckSquare,
  FiTrendingUp,
} from "react-icons/fi";
import { FaBaby, FaFemale } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

// Helper hook for smooth number counter animation
const useAnimatedCounter = (endValue, duration = 800) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const target = Number(endValue) || 0;
    if (target === 0) {
      setCount(0);
      return;
    }

    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [endValue, duration]);

  return count;
};

// Mini Sparkline Component
const MiniSparkline = ({ color = "#1976D2", points = [] }) => {
  const pts = Array.isArray(points) && points.length > 1 ? points : [0, 0];
  const max = Math.max(...pts, 1);
  const min = Math.min(...pts, 0);
  const range = max - min || 1;
  const width = 80;
  const height = 28;

  const pathData = pts
    .map((val, idx) => {
      const x = (idx / (pts.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <path d={pathData} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// Single KPI Card Component
const KPICardItem = ({ card, onClick }) => {
  const animatedCount = useAnimatedCounter(card.count);

  return (
    <div
      style={{
        ...styles.card,
        borderTop: `4px solid ${card.borderColor}`,
      }}
      className="glass-card"
      onClick={() => onClick && onClick(card.path)}
    >
      <div style={styles.cardHeader}>
        <div>
          <span style={styles.cardTitle}>{card.title}</span>
          <div style={styles.cardCountRow}>
            <span style={{ ...styles.cardCount, color: card.borderColor }}>
              {animatedCount}
            </span>
          </div>
        </div>

        <div style={{ ...styles.iconWrapper, backgroundColor: card.bgLight }}>
          {card.icon}
        </div>
      </div>

      <div style={styles.cardFooter}>
        <div style={styles.subtextGroup}>
          <FiTrendingUp style={{ color: card.borderColor, marginRight: 4, fontSize: 12 }} />
          <span style={styles.cardSubtext}>{card.subtext}</span>
        </div>

        <div style={styles.sparklineWrapper}>
          <MiniSparkline color={card.borderColor} points={card.sparkline} />
        </div>
      </div>
    </div>
  );
};

const SummaryCard = ({
  stats = {},
  totalPatients = 0,
  totalMothers = 0,
  totalChildren = 0,
  todaysVisits = 0,
  telemedicineCount = 0,
  highRiskMothers = 0,
  vaccinationsDue = 0,
  followupsDue = 0,
  onCardClick,
}) => {
  const navigate = useNavigate();

  const handleCardClick = (path) => {
    if (onCardClick) onCardClick(path);
    else navigate(path);
  };

  const primaryCards = [
    {
      id: "patients",
      title: "TOTAL PATIENTS",
      count: stats.totalPatients ?? totalPatients ?? 0,
      subtext: "Registered Health Records",
      icon: <FiUsers style={{ color: "#1976D2", fontSize: 24 }} />,
      borderColor: "#1976D2",
      bgLight: "#E3F2FD",
      path: "/patients",
      sparkline: [0, 0, 0, 0, 0, 0, stats.totalPatients || 0],
    },
    {
      id: "malePatients",
      title: "MALE PATIENTS",
      count: stats.malePatients ?? 0,
      subtext: "Male Demographics",
      icon: <FiUsers style={{ color: "#0288D1", fontSize: 24 }} />,
      borderColor: "#0288D1",
      bgLight: "#E1F5FE",
      path: "/patients",
      sparkline: [0, 0, 0, 0, 0, 0, stats.malePatients || 0],
    },
    {
      id: "femalePatients",
      title: "FEMALE PATIENTS",
      count: stats.femalePatients ?? 0,
      subtext: "Female Demographics",
      icon: <FaFemale style={{ color: "#E91E63", fontSize: 24 }} />,
      borderColor: "#E91E63",
      bgLight: "#FCE4EC",
      path: "/patients",
      sparkline: [0, 0, 0, 0, 0, 0, stats.femalePatients || 0],
    },
    {
      id: "mothers",
      title: "PREGNANT WOMEN",
      count: stats.pregnantWomen ?? totalMothers ?? 0,
      subtext: "Active ANC Tracking",
      icon: <FaFemale style={{ color: "#C2185B", fontSize: 24 }} />,
      borderColor: "#C2185B",
      bgLight: "#FCE4EC",
      path: "/maternal",
      sparkline: [0, 0, 0, 0, 0, 0, stats.pregnantWomen || 0],
    },
  ];

  const operationsCards = [
    {
      id: "todayVisits",
      title: "TODAY'S VISITS",
      count: stats.todaysVisits ?? todaysVisits ?? 0,
      subtext: "Visits Scheduled Today",
      icon: <FiCalendar style={{ color: "#00838F", fontSize: 24 }} />,
      borderColor: "#00838F",
      bgLight: "#E0F7FA",
      path: "/appointments",
      sparkline: [0, 0, 0, 0, 0, 0, stats.todaysVisits || 0],
    },
    {
      id: "telemedicine",
      title: "HOME VISITS & FOLLOW-UP",
      count: stats.telemedicineConsultations ?? telemedicineCount ?? 0,
      subtext: "Total Logged Field Visits",
      icon: <FiCalendar style={{ color: "#0097A7", fontSize: 24 }} />,
      borderColor: "#0097A7",
      bgLight: "#E0F7FA",
      path: "/home-visits",
      sparkline: [0, 0, 0, 0, 0, 0, stats.telemedicineConsultations || 0],
    },
    {
      id: "aiHighRisk",
      title: "AI HIGH RISK CASES",
      count: stats.aiHighRiskPatients ?? 0,
      subtext: "Predictive AI Risk Screening",
      icon: <FiAlertTriangle style={{ color: "#7B1FA2", fontSize: 24 }} />,
      borderColor: "#7B1FA2",
      bgLight: "#F3E5F5",
      path: "/ai-health-prediction",
      sparkline: [0, 0, 0, 0, 0, 0, stats.aiHighRiskPatients || 0],
    },
    {
      id: "emergencyCases",
      title: "EMERGENCY / REFERRAL",
      count: stats.emergencyCases ?? 0,
      subtext: "Urgent Referral Cases",
      icon: <FiAlertTriangle style={{ color: "#B71C1C", fontSize: 24 }} />,
      borderColor: "#B71C1C",
      bgLight: "#FFEBEE",
      path: "/reports",
      sparkline: [0, 0, 0, 0, 0, 0, stats.emergencyCases || 0],
    },
  ];

  const programIndicators = [
    {
      id: "children",
      title: "CHILD RECORDS",
      count: stats.childRecords ?? totalChildren ?? 0,
      subtext: "0-5y Growth Registry",
      icon: <FaBaby style={{ color: "#2E7D32", fontSize: 24 }} />,
      borderColor: "#2E7D32",
      bgLight: "#E8F5E9",
      path: "/children",
      sparkline: [0, 0, 0, 0, 0, 0, stats.childRecords || 0],
    },
    {
      id: "vaccinesDue",
      title: "VACCINATIONS DUE",
      count: stats.vaccinationsDue ?? vaccinationsDue ?? 0,
      subtext: "Doses Due in Field",
      icon: <FiClock style={{ color: "#ED6C02", fontSize: 24 }} />,
      borderColor: "#ED6C02",
      bgLight: "#FFF3E0",
      path: "/vaccination",
      sparkline: [0, 0, 0, 0, 0, 0, stats.vaccinationsDue || 0],
    },
    {
      id: "vaccinesCompleted",
      title: "VACCINATIONS GIVEN",
      count: stats.vaccinationsCompleted ?? 0,
      subtext: "Administered Doses",
      icon: <FiCheckSquare style={{ color: "#388E3C", fontSize: 24 }} />,
      borderColor: "#388E3C",
      bgLight: "#E8F5E9",
      path: "/vaccination",
      sparkline: [0, 0, 0, 0, 0, 0, stats.vaccinationsCompleted || 0],
    },
    {
      id: "highRisk",
      title: "HIGH RISK PREGNANCIES",
      count: stats.highRiskPregnancies ?? highRiskMothers ?? 0,
      subtext: "High Risk ANC Alerts",
      icon: <FiAlertTriangle style={{ color: "#D32F2F", fontSize: 24 }} />,
      borderColor: "#D32F2F",
      bgLight: "#FFEBEE",
      path: "/maternal",
      sparkline: [0, 0, 0, 0, 0, 0, stats.highRiskPregnancies || 0],
    },
  ];

  return (
    <div style={styles.container} className="no-print">
      {/* 1. PRIMARY DEMOGRAPHICS KPI ROW */}
      <div style={styles.sectionBlock}>
        <div style={styles.headerRow}>
          <h2 style={styles.sectionTitle}>📋 Primary Patient Demographics</h2>
          <span style={styles.sectionSubtitle}>Real-time population counts from MongoDB</span>
        </div>
        <div style={styles.gridContainer}>
          {primaryCards.map((card) => (
            <KPICardItem key={card.id} card={card} onClick={handleCardClick} />
          ))}
        </div>
      </div>

      {/* 2. HEALTH OPERATIONS KPI ROW */}
      <div style={styles.sectionBlock}>
        <div style={styles.headerRow}>
          <h2 style={styles.sectionTitle}>⚡ Health Operations & Field Risk Indicators</h2>
          <span style={styles.sectionSubtitle}>Live field visits, AI risk screenings & emergency alerts</span>
        </div>
        <div style={styles.gridContainer}>
          {operationsCards.map((card) => (
            <KPICardItem key={card.id} card={card} onClick={handleCardClick} />
          ))}
        </div>
      </div>

      {/* 3. PROGRAM IMMUNIZATION & CHILD INDICATORS */}
      <div style={styles.sectionBlock}>
        <div style={styles.gridContainer}>
          {programIndicators.map((card) => (
            <KPICardItem key={card.id} card={card} onClick={handleCardClick} />
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "28px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  sectionBlock: {
    display: "flex",
    flexDirection: "column",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "8px",
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  sectionSubtitle: {
    fontSize: "13px",
    color: "#546E7A",
  },
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "18px",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
    borderRadius: "20px",
    padding: "20px 22px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    cursor: "pointer",
    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
    position: "relative",
    overflow: "hidden",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "12px",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#546E7A",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  cardCountRow: {
    display: "flex",
    alignItems: "baseline",
    marginTop: "4px",
  },
  cardCount: {
    fontSize: "36px",
    fontWeight: "800",
    lineHeight: "1",
    letterSpacing: "-1px",
  },
  iconWrapper: {
    width: "46px",
    height: "46px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    flexShrink: 0,
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: "8px",
    paddingTop: "8px",
    borderTop: "1px solid rgba(236, 239, 241, 0.6)",
  },
  subtextGroup: {
    display: "flex",
    alignItems: "center",
  },
  cardSubtext: {
    fontSize: "12px",
    color: "#78909C",
    fontWeight: "600",
  },
  sparklineWrapper: {
    opacity: 0.85,
  },
};

export default SummaryCard;
