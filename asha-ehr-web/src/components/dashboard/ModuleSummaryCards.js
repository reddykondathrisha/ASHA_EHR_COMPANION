import React from "react";
import {
  FiHeart,
  FiSmile,
  FiShield,
  FiCpu,
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const ModuleSummaryCards = ({
  maternalSummary = {},
  childSummary = {},
  vaccinationSummary = {},
  aiSummary = {},
  telemedicineSummary = {},
}) => {
  const navigate = useNavigate();

  // Circular Gauge Calculations for Vaccination Coverage
  const vaxCoverage = vaccinationSummary.coveragePercent || 0;
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (vaxCoverage / 100) * circumference;

  return (
    <div style={styles.container} className="no-print animate-fade-in">
      <div style={styles.headerRow}>
        <h2 style={styles.sectionTitle}>🏥 Sub-Center Specialized Healthcare Modules</h2>
        <span style={styles.sectionSubtitle}>Integrated National Health Mission (NHM) Program Summaries</span>
      </div>

      <div style={styles.grid}>
        {/* 1. MATERNAL HEALTH CARD */}
        <div style={{ ...styles.card, borderTop: "4px solid #C2185B" }} className="glass-card">
          <div style={styles.cardHeader}>
            <div style={styles.headerTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#FCE4EC", color: "#C2185B" }}>
                <FiHeart style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Maternal Health (ANC)</h3>
                <span style={styles.cardSub}>Antenatal Care & EDD Tracking</span>
              </div>
            </div>
            <span style={{ ...styles.badge, backgroundColor: "#FCE4EC", color: "#C2185B" }}>
              {maternalSummary.ancProgressPercent || 0}% Progress
            </span>
          </div>

          <div style={styles.metricsGrid}>
            <div style={styles.metricItem}>
              <span style={styles.metricVal}>{maternalSummary.totalMothers || 0}</span>
              <span style={styles.metricLabel}>Registered Mothers</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#D32F2F" }}>{maternalSummary.highRiskAnc || 0}</span>
              <span style={styles.metricLabel}>High Risk ANC</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#2E7D32" }}>{maternalSummary.normalPregnancy || 0}</span>
              <span style={styles.metricLabel}>Normal Pregnancy</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#00838F" }}>{maternalSummary.upcomingEddCount || 0}</span>
              <span style={styles.metricLabel}>Upcoming EDD</span>
            </div>
          </div>

          <div style={styles.progressRow}>
            <div style={styles.progressBg}>
              <div style={{ ...styles.progressFill, width: `${maternalSummary.ancProgressPercent || 0}%`, backgroundColor: "#C2185B" }} />
            </div>
          </div>

          <button style={styles.actionBtnMaternal} onClick={() => navigate("/maternal")}>
            Open Maternal Register <FiArrowRight style={{ marginLeft: 6 }} />
          </button>
        </div>

        {/* 2. CHILD HEALTH CARD */}
        <div style={{ ...styles.card, borderTop: "4px solid #2E7D32" }} className="glass-card">
          <div style={styles.cardHeader}>
            <div style={styles.headerTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
                <FiSmile style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Child Health & Nutrition</h3>
                <span style={styles.cardSub}>WHO 0-5y Growth Standard</span>
              </div>
            </div>
            <span style={{ ...styles.badge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
              {childSummary.nutritionPercent || 0}% Healthy
            </span>
          </div>

          <div style={styles.metricsGrid}>
            <div style={styles.metricItem}>
              <span style={styles.metricVal}>{childSummary.totalChildren || 0}</span>
              <span style={styles.metricLabel}>Children (0-5y)</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#2E7D32" }}>{childSummary.normalGrowthCount || 0}</span>
              <span style={styles.metricLabel}>Normal Growth</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#ED6C02" }}>{childSummary.mamCount || 0}</span>
              <span style={styles.metricLabel}>MAM (Moderate)</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#D32F2F" }}>{childSummary.samCount || 0}</span>
              <span style={styles.metricLabel}>SAM (Severe)</span>
            </div>
          </div>

          <div style={styles.progressRow}>
            <div style={styles.progressBg}>
              <div style={{ ...styles.progressFill, width: `${childSummary.nutritionPercent || 0}%`, backgroundColor: "#2E7D32" }} />
            </div>
          </div>

          <button style={styles.actionBtnChild} onClick={() => navigate("/children")}>
            Open Child Register <FiArrowRight style={{ marginLeft: 6 }} />
          </button>
        </div>

        {/* 3. VACCINATION COVERAGE CARD */}
        <div style={{ ...styles.card, borderTop: "4px solid #ED6C02" }} className="glass-card">
          <div style={styles.cardHeader}>
            <div style={styles.headerTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#FFF3E0", color: "#ED6C02" }}>
                <FiShield style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Vaccination Coverage</h3>
                <span style={styles.cardSub}>Universal Immunization Program</span>
              </div>
            </div>
          </div>

          <div style={styles.vaxCircleWrapper}>
            <svg width="80" height="80" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r={radius} stroke="#ECEFF1" strokeWidth="7" fill="none" />
              <circle
                cx="40"
                cy="40"
                r={radius}
                stroke="#ED6C02"
                strokeWidth="7"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 40 40)"
              />
              <text x="40" y="45" textAnchor="middle" fontSize="15" fontWeight="800" fill="#ED6C02">
                {vaxCoverage}%
              </text>
            </svg>

            <div style={styles.vaxStatsList}>
              <div>Given: <strong>{vaccinationSummary.completedDoses || 0}</strong></div>
              <div>Due: <strong>{vaccinationSummary.pendingDoses || 0}</strong></div>
              <div>Overdue: <strong style={{ color: "#D32F2F" }}>{vaccinationSummary.overdueDoses || 0}</strong></div>
            </div>
          </div>

          <button style={styles.actionBtnVax} onClick={() => navigate("/vaccination")}>
            Immunization Register <FiArrowRight style={{ marginLeft: 6 }} />
          </button>
        </div>

        {/* 4. AI HEALTH PREDICTION CARD */}
        <div style={{ ...styles.card, borderTop: "4px solid #7C3AED" }} className="glass-card">
          <div style={styles.cardHeader}>
            <div style={styles.headerTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#F3E8FF", color: "#7C3AED" }}>
                <FiCpu style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>AI Predictive Risk</h3>
                <span style={styles.cardSub}>Machine Learning Risk Model</span>
              </div>
            </div>
            <span style={{ ...styles.badge, backgroundColor: "#F3E8FF", color: "#7C3AED" }}>
              {aiSummary.predictionAccuracyPercent || 0}% Accuracy
            </span>
          </div>

          <div style={styles.metricsGrid}>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#EF4444" }}>{aiSummary.highRiskCount || 0}</span>
              <span style={styles.metricLabel}>High AI Risk</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#F59E0B" }}>{aiSummary.mediumRiskCount || 0}</span>
              <span style={styles.metricLabel}>Medium AI Risk</span>
            </div>
            <div style={styles.metricItem}>
              <span style={{ ...styles.metricVal, color: "#22C55E" }}>{aiSummary.lowRiskCount || 0}</span>
              <span style={styles.metricLabel}>Low AI Risk</span>
            </div>
          </div>

          <div style={styles.categoriesBox}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#6B7280" }}>Scanned Risk Categories:</span>
            <div style={styles.tagWrap}>
              {(aiSummary.diseaseCategories || []).map((cat, idx) => (
                <span key={idx} style={styles.diseaseTag}>
                  {cat.name}: <strong>{cat.count}</strong>
                </span>
              ))}
            </div>
          </div>

          <button style={styles.actionBtnAi} onClick={() => navigate("/ai-health-prediction")}>
            AI Predictive Assessment <FiArrowRight style={{ marginLeft: 6 }} />
          </button>
        </div>

        {/* 5. TELEMEDICINE SUMMARY CARD */}
        <div style={{ ...styles.card, borderTop: "4px solid #06B6D4" }} className="glass-card">
          <div style={styles.cardHeader}>
            <div style={styles.headerTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#E0F2FE", color: "#06B6D4" }}>
                <FiCalendar style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Home Visits & Follow-up</h3>
                <span style={styles.cardSub}>Patient Field Care & Follow-up Progress</span>
              </div>
            </div>
            <span style={{ ...styles.badge, backgroundColor: "#E0F2FE", color: "#0284C7" }}>
              📋 Field Care Active
            </span>
          </div>

          <div style={styles.teleModesGrid}>
            <div style={styles.teleModeItem}>
              <FiCheckCircle style={{ color: "#16A34A", marginRight: 4 }} />
              <span>Visits Today: <strong>{telemedicineSummary.visitsToday || telemedicineSummary.completedConsults || 0}</strong></span>
            </div>
            <div style={styles.teleModeItem}>
              <FiClock style={{ color: "#EAB308", marginRight: 4 }} />
              <span>Due Today: <strong>{telemedicineSummary.dueToday || 0}</strong></span>
            </div>
            <div style={styles.teleModeItem}>
              <FiAlertCircle style={{ color: "#DC2626", marginRight: 4 }} />
              <span>Overdue: <strong>{telemedicineSummary.overdueFollowUps || 0}</strong></span>
            </div>
          </div>

          <div style={styles.teleSubRow}>
            <span>Upcoming: <strong>{telemedicineSummary.upcomingFollowUps || 0}</strong></span>
            <span>Total Logged: <strong>{telemedicineSummary.totalConsultations || 0}</strong></span>
          </div>

          <button style={styles.actionBtnTele} onClick={() => navigate("/home-visits")}>
            Home Visits & Follow-up Console <FiArrowRight style={{ marginLeft: 6 }} />
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    marginBottom: "28px",
  },
  headerRow: {
    marginBottom: "16px",
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0F172A",
    margin: 0,
  },
  sectionSubtitle: {
    fontSize: "13px",
    color: "#64748B",
    margin: "2px 0 0 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(12px)",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
    border: "1px solid #E2E8F0",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "16px",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#0F172A",
    margin: 0,
  },
  cardSub: {
    fontSize: "12px",
    color: "#64748B",
    margin: "2px 0 0 0",
  },
  badge: {
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "700",
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "12px",
    marginBottom: "14px",
  },
  metricItem: {
    backgroundColor: "#F8FAFC",
    borderRadius: "10px",
    padding: "10px",
    border: "1px solid #F1F5F9",
  },
  metricVal: {
    display: "block",
    fontSize: "18px",
    fontWeight: "800",
    color: "#0F172A",
  },
  metricLabel: {
    fontSize: "11px",
    color: "#64748B",
    fontWeight: "600",
  },
  progressRow: {
    marginBottom: "16px",
  },
  progressBg: {
    width: "100%",
    height: "8px",
    backgroundColor: "#E2E8F0",
    borderRadius: "4px",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: "4px",
    transition: "width 0.6s ease",
  },
  vaxCircleWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    marginBottom: "16px",
    padding: "10px",
    backgroundColor: "#FFFBEB",
    borderRadius: "12px",
    border: "1px solid #FEF3C7",
  },
  vaxStatsList: {
    fontSize: "13px",
    color: "#475569",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  categoriesBox: {
    marginBottom: "14px",
  },
  tagWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    marginTop: "6px",
  },
  diseaseTag: {
    backgroundColor: "#F3E8FF",
    color: "#6B21A8",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
  },
  teleModesGrid: {
    display: "flex",
    justifyContent: "space-between",
    backgroundColor: "#F0F9FF",
    padding: "10px 12px",
    borderRadius: "10px",
    fontSize: "12px",
    marginBottom: "12px",
  },
  teleModeItem: {
    display: "flex",
    alignItems: "center",
    color: "#0369A1",
  },
  teleSubRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
    color: "#475569",
    marginBottom: "16px",
  },
  actionBtnMaternal: {
    backgroundColor: "#C2185B",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    padding: "10px",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    width: "100%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnChild: {
    backgroundColor: "#15803D",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    padding: "10px",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    width: "100%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnVax: {
    backgroundColor: "#D97706",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    padding: "10px",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    width: "100%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnAi: {
    backgroundColor: "#7C3AED",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    padding: "10px",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    width: "100%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnTele: {
    backgroundColor: "#0284C7",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "10px",
    padding: "10px",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
    width: "100%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default ModuleSummaryCards;
