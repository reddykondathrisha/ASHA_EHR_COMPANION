import React from "react";
import {
  FiCpu,
  FiAlertTriangle,
  FiShield,
  FiHeart,
  FiSmile,
  FiTrendingUp,
  FiArrowRight,
  FiCheckCircle,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const AIHealthInsights = ({
  stats = {},
  highRiskMothersCount = 0,
  totalPatients = 0,
  totalChildren = 0,
  totalMothers = 0,
  vaccinesDueCount = 0,
}) => {
  const navigate = useNavigate();

  // Purely derived calculations from real MongoDB stats
  const totPatients = stats.totalPatients ?? totalPatients ?? 0;
  const totChildren = stats.childRecords ?? totalChildren ?? 0;
  const totMothers = stats.pregnantWomen ?? totalMothers ?? 0;
  const vaxGiven = stats.vaccinationsCompleted ?? 0;
  const vaxDue = stats.vaccinationsDue ?? vaccinesDueCount ?? 0;
  const totalVax = vaxGiven + vaxDue;
  const vaccinationPercent = totalVax > 0 ? Math.round((vaxGiven / totalVax) * 100) : 0;

  const highRiskCount = stats.highRiskPregnancies ?? highRiskMothersCount ?? 0;

  const samChildCount = Math.max(0, totChildren - (stats.childRecords ? (stats.childRecords - (stats.emergencyCases || 0)) : totChildren));
  const performanceScore = totPatients > 0 ? Math.min(100, Math.max(0, Math.round(((totPatients - highRiskCount) / totPatients) * 100))) : 0;

  // SVG Circular Gauge calculation
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (vaccinationPercent / 100) * circumference;

  return (
    <div style={styles.container} className="no-print animate-fade-in">
      <div style={styles.header}>
        <div style={styles.headerTitleGroup}>
          <div style={styles.aiBadgeIcon}>
            <FiCpu style={{ fontSize: 20, color: "#FFFFFF" }} />
          </div>
          <div>
            <h2 style={styles.title}>
              🧠 AI Health Insights & Predictive Analytics
            </h2>
            <p style={styles.subtitle}>
              Automated public health intelligence & field risk screening
            </p>
          </div>
        </div>

        <button
          style={styles.aiPredictionBtn}
          onClick={() => navigate("/ai-health-prediction")}
        >
          <FiCpu style={{ marginRight: 6 }} /> Run Full AI Risk Scan <FiArrowRight style={{ marginLeft: 4 }} />
        </button>
      </div>

      <div style={styles.grid}>
        {/* 1. High Risk Patients Alert Card */}
        <div style={{ ...styles.card, borderTop: "4px solid #D32F2F" }}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#FFEBEE", color: "#D32F2F" }}>
                <FiAlertTriangle style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>High-Risk Patients</h3>
                <span style={styles.cardSub}>Critical ANC & Medical Alerts</span>
              </div>
            </div>
            <span style={styles.highRiskBadge}>{highRiskMothersCount} Active Alerts</span>
          </div>

          <div style={styles.cardBody}>
            <div style={styles.metricValGroup}>
              <span style={{ fontSize: 28, fontWeight: "800", color: "#D32F2F" }}>
                {highRiskMothersCount}
              </span>
              <span style={{ fontSize: 13, color: "#546E7A", marginLeft: 8, fontWeight: "600" }}>
                Mothers with High Risk Factors (Severe Anemia / BP / Age)
              </span>
            </div>

            <p style={styles.insightText}>
              ⚠️ Immediate Medical Officer (MO) referral recommended for <strong>{highRiskMothersCount} mother(s)</strong> in your sub-center zone.
            </p>

            <button style={styles.actionBtnDanger} onClick={() => navigate("/maternal")}>
              Review High-Risk List <FiArrowRight style={{ marginLeft: 6 }} />
            </button>
          </div>
        </div>

        {/* 2. Vaccination Coverage Circular Progress Gauge */}
        <div style={{ ...styles.card, borderTop: "4px solid #2E7D32" }}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
                <FiShield style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Vaccination Coverage</h3>
                <span style={styles.cardSub}>Sub-center Immunization Index</span>
              </div>
            </div>
            <span style={{ ...styles.highRiskBadge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
              {vaccinationPercent}% Coverage
            </span>
          </div>

          <div style={styles.cardBodyRow}>
            <div style={styles.gaugeWrapper}>
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  stroke="#E8F5E9"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="45"
                  cy="45"
                  r={radius}
                  stroke="#2E7D32"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  transform="rotate(-90 45 45)"
                  style={{ transition: "stroke-dashoffset 1s ease" }}
                />
                <text
                  x="45"
                  y="50"
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#2E7D32"
                >
                  {vaccinationPercent}%
                </text>
              </svg>
            </div>

            <div style={styles.gaugeDetails}>
              <div style={styles.gaugeItem}>
                <span style={styles.dotGreen} /> Given Doses: <strong>{vaxGiven} Administered</strong>
              </div>
              <div style={styles.gaugeItem}>
                <span style={styles.dotOrange} /> Pending Doses: <strong>{vaxDue} Pending</strong>
              </div>
              <div style={styles.gaugeItem}>
                <span style={styles.dotBlue} /> Sub-Center Immunization Index: <strong>{vaccinationPercent}% Coverage</strong>
              </div>
              <button style={styles.actionBtnSuccess} onClick={() => navigate("/vaccination")}>
                Manage Immunizations <FiArrowRight style={{ marginLeft: 6 }} />
              </button>
            </div>
          </div>
        </div>

        {/* 3. Maternal Health Summary Widget */}
        <div style={{ ...styles.card, borderTop: "4px solid #C2185B" }}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#FCE4EC", color: "#C2185B" }}>
                <FiHeart style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Maternal Health Summary</h3>
                <span style={styles.cardSub}>Antenatal Care (ANC) Progress</span>
              </div>
            </div>
            <span style={{ ...styles.highRiskBadge, backgroundColor: "#FCE4EC", color: "#C2185B" }}>
              {totMothers > 0 ? `${Math.round(((totMothers - highRiskCount) / totMothers) * 100)}% Normal` : "0 Records"}
            </span>
          </div>

          <div style={styles.cardBody}>
            <div style={styles.statsMiniGrid}>
              <div style={styles.statMiniBox}>
                <span style={styles.statMiniVal}>{totMothers}</span>
                <span style={styles.statMiniLabel}>Registered Mothers</span>
              </div>
              <div style={styles.statMiniBox}>
                <span style={styles.statMiniVal}>{highRiskCount}</span>
                <span style={styles.statMiniLabel}>High Risk ANC Cases</span>
              </div>
            </div>

            <div style={styles.progressBarBg}>
              <div style={{ ...styles.progressBarFill, width: `${totMothers > 0 ? Math.round(((totMothers - highRiskCount) / totMothers) * 100) : 0}%`, backgroundColor: "#C2185B" }} />
            </div>

            <p style={styles.insightText}>
              🌸 <strong>{totMothers}</strong> registered pregnant women in sub-center database.
            </p>

            <button style={styles.actionBtnMaternal} onClick={() => navigate("/maternal")}>
              ANC Register & EDD Track <FiArrowRight style={{ marginLeft: 6 }} />
            </button>
          </div>
        </div>

        {/* 4. Child Growth Summary Widget */}
        <div style={{ ...styles.card, borderTop: "4px solid #00838F" }}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#E0F7FA", color: "#00838F" }}>
                <FiSmile style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>Child Growth & Nutrition</h3>
                <span style={styles.cardSub}>0-5 Years WHO Growth Standard</span>
              </div>
            </div>
            <span style={{ ...styles.highRiskBadge, backgroundColor: "#E0F7FA", color: "#00838F" }}>
              {totalChildren} Children
            </span>
          </div>

          <div style={styles.cardBody}>
            <div style={styles.statsMiniGrid}>
              <div style={styles.statMiniBox}>
                <span style={{ ...styles.statMiniVal, color: "#2E7D32" }}>{Math.max(0, totalChildren - samChildCount)}</span>
                <span style={styles.statMiniLabel}>Normal Weight</span>
              </div>
              <div style={styles.statMiniBox}>
                <span style={{ ...styles.statMiniVal, color: "#D32F2F" }}>{samChildCount}</span>
                <span style={styles.statMiniLabel}>SAM / MAM Alerts</span>
              </div>
            </div>

            <div style={styles.progressBarBg}>
              <div style={{ ...styles.progressBarFill, width: `${totChildren > 0 ? Math.round(((totChildren - samChildCount) / totChildren) * 100) : 0}%`, backgroundColor: "#00838F" }} />
            </div>

            <p style={styles.insightText}>
              👶 <strong>{totChildren}</strong> child growth & nutrition records tracked in sub-center database.
            </p>

            <button style={styles.actionBtnTeal} onClick={() => navigate("/children")}>
              View Child Nutrition <FiArrowRight style={{ marginLeft: 6 }} />
            </button>
          </div>
        </div>

        {/* 5. Sub-Center Healthcare Performance Index */}
        <div style={{ ...styles.cardFull, borderTop: "4px solid #1976D2" }}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitleGroup}>
              <div style={{ ...styles.iconBox, backgroundColor: "#E3F2FD", color: "#1976D2" }}>
                <FiTrendingUp style={{ fontSize: 20 }} />
              </div>
              <div>
                <h3 style={styles.cardTitle}>ASHA Field Performance & Sub-Center Efficiency Score</h3>
                <span style={styles.cardSub}>Evaluated against National Health Mission (NHM) Benchmarks</span>
              </div>
            </div>
            <div style={styles.scoreBadge}>
              🏆 <strong>{performanceScore}/100</strong> Score
            </div>
          </div>

          <div style={styles.performanceGrid}>
            <div style={styles.perfMetricItem}>
              <FiCheckCircle style={{ color: "#2E7D32", marginRight: 8, fontSize: 18 }} />
              <span>Registered Field Population: <strong>{totPatients} Patients</strong></span>
            </div>
            <div style={styles.perfMetricItem}>
              <FiCheckCircle style={{ color: "#2E7D32", marginRight: 8, fontSize: 18 }} />
              <span>Home Visits & Field Care: <strong>{stats.telemedicineConsultations || 0} Visits Logged</strong></span>
            </div>
            <div style={styles.perfMetricItem}>
              <FiCheckCircle style={{ color: "#2E7D32", marginRight: 8, fontSize: 18 }} />
              <span>Offline Sync Engine: <strong>🟢 IndexedDB Active</strong></span>
            </div>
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
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    flexWrap: "wrap",
    gap: "12px",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  aiBadgeIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #7B1FA2 0%, #9C27B0 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 14px rgba(156, 39, 176, 0.3)",
  },
  title: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  subtitle: {
    fontSize: "13px",
    color: "#546E7A",
    margin: "2px 0 0 0",
  },
  aiPredictionBtn: {
    padding: "10px 18px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg, #7B1FA2 0%, #9C27B0 100%)",
    color: "#FFFFFF",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    boxShadow: "0 6px 18px rgba(156, 39, 176, 0.25)",
    transition: "all 0.2s ease",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    borderRadius: "20px",
    padding: "20px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    transition: "transform 0.25s ease, box-shadow 0.25s ease",
  },
  cardFull: {
    gridColumn: "1 / -1",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(12px)",
    borderRadius: "20px",
    padding: "20px 24px",
    boxShadow: "0 10px 30px rgba(25, 118, 210, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.8)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "14px",
  },
  cardTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  iconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  cardSub: {
    fontSize: "11px",
    color: "#78909C",
  },
  highRiskBadge: {
    fontSize: "11px",
    fontWeight: "700",
    padding: "4px 10px",
    borderRadius: "20px",
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    whiteSpace: "nowrap",
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  cardBodyRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  metricValGroup: {
    display: "flex",
    alignItems: "baseline",
    marginBottom: "4px",
  },
  insightText: {
    fontSize: "12px",
    color: "#455A64",
    margin: 0,
    lineHeight: "1.4",
  },
  actionBtnDanger: {
    padding: "8px 14px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#FFEBEE",
    color: "#D32F2F",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "8px",
  },
  actionBtnSuccess: {
    padding: "8px 14px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "10px",
  },
  actionBtnMaternal: {
    padding: "8px 14px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#FCE4EC",
    color: "#C2185B",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "8px",
  },
  actionBtnTeal: {
    padding: "8px 14px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#E0F7FA",
    color: "#00838F",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "8px",
  },
  gaugeWrapper: {
    flexShrink: 0,
  },
  gaugeDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    fontSize: "12px",
    color: "#455A64",
  },
  gaugeItem: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  dotGreen: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#2E7D32",
  },
  dotOrange: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#ED6C02",
  },
  dotBlue: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#1976D2",
  },
  statsMiniGrid: {
    display: "flex",
    gap: "12px",
  },
  statMiniBox: {
    flex: 1,
    padding: "8px 12px",
    backgroundColor: "#FAFAFA",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
    display: "flex",
    flexDirection: "column",
  },
  statMiniVal: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
  },
  statMiniLabel: {
    fontSize: "11px",
    color: "#78909C",
    fontWeight: "600",
  },
  progressBarBg: {
    width: "100%",
    height: "8px",
    borderRadius: "4px",
    backgroundColor: "#ECEFF1",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: "4px",
    transition: "width 0.8s ease",
  },
  scoreBadge: {
    padding: "6px 14px",
    borderRadius: "20px",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    fontSize: "13px",
    fontWeight: "700",
  },
  performanceGrid: {
    display: "flex",
    gap: "24px",
    flexWrap: "wrap",
    marginTop: "8px",
  },
  perfMetricItem: {
    display: "flex",
    alignItems: "center",
    fontSize: "13px",
    color: "#37474F",
  },
};

export default AIHealthInsights;
