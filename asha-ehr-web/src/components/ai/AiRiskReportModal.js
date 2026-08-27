import React from "react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import {
  FiFileText,
  FiAlertCircle,
  FiCalendar,
  FiActivity,
  FiDroplet,
  FiTrendingUp,
  FiAward,
} from "react-icons/fi";
import { exportRiskReportPDF } from "../../utils/aiRiskExport";
import { getDisplayRiskLevel, normalizeRiskLevel, getPatientType } from "../../utils/aiRiskHelpers";

const AiRiskReportModal = ({ show, onClose, record, workerId = "ASH-1001" }) => {
  if (!record) return null;

  const patientName = record.patientName || record.name || "Patient";
  const assessment = record.assessment || {};
  const risks = assessment.risks || record.risks || {};

  const overallScore = record.overallScore ?? record.riskScore ?? assessment.overallScore ?? assessment.riskScore ?? 0;
  const normalizedLevel = normalizeRiskLevel(record);
  const displayLevel = getDisplayRiskLevel(record);

  // Score Badge Color
  let levelBg = "#E8F5E9";
  let levelColor = "#2E7D32";
  if (normalizedLevel === "HIGH") {
    levelBg = "#FFEBEE";
    levelColor = "#C62828";
  } else if (normalizedLevel === "MEDIUM") {
    levelBg = "#FFF3E0";
    levelColor = "#E65100";
  }

  const riskCategories = [
    { name: "Hypertension Risk", data: risks.hypertension, icon: <FiActivity /> },
    { name: "Diabetes Risk", data: risks.diabetes, icon: <FiTrendingUp /> },
    { name: "Anemia Risk", data: risks.anemia, icon: <FiDroplet /> },
    { name: "Obesity / BMI Risk", data: risks.obesity, icon: <FiActivity /> },
    { name: "Maternal Health Risk", data: risks.maternal, icon: <FiAward /> },
    { name: "Child Malnutrition Risk", data: risks.child, icon: <FiAlertCircle /> },
  ];

  const patientId = record.patientId || record._id || "N/A";
  const village = record.village || "N/A";
  const patientType = getPatientType(record);
  const possibleCondition = record.possibleCondition || assessment.possibleCondition || "Normal Baseline Parameters";
  const recommendation = record.recommendation || assessment.recommendation || "Continue routine preventive checkups";

  return (
    <Modal
      show={show}
      onClose={onClose}
      title="Clinical AI Patient Risk Report"
      maxWidth="780px"
    >
      <div style={styles.container}>
        {/* Non-Diagnostic Disclaimer */}
        <div style={styles.disclaimerBox}>
          <FiAlertCircle style={{ fontSize: "16px", color: "#E65100", flexShrink: 0 }} />
          <span>
            {assessment.disclaimer ||
              "AI-assisted risk assessment for decision support only. This is not a medical diagnosis. Clinical evaluation by a qualified healthcare professional is required."}
          </span>
        </div>

        {/* Patient Demographics & Overall Gauge Card */}
        <div style={styles.demographicsCard}>
          <div style={styles.patientInfo}>
            <h3 style={styles.patientTitle}>{patientName}</h3>
            <div style={styles.metaRow}>
              <span>Patient ID: <strong>{patientId}</strong></span>
              <span>Patient Type: <strong>{patientType}</strong></span>
              <span>Village: <strong>{village}</strong></span>
            </div>
            <div style={styles.vitalsSummary}>
              <span>Assessment Date: <strong>{record.analyzedAt ? new Date(record.analyzedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : (record.createdAt ? new Date(record.createdAt).toLocaleDateString("en-IN") : "Today")}</strong></span>
            </div>
          </div>

          {/* Score Circular Badge */}
          <div style={{ ...styles.gaugeBox, backgroundColor: levelBg, borderColor: levelColor }}>
            <span style={{ ...styles.gaugeVal, color: levelColor }}>{overallScore}%</span>
            <span style={{ ...styles.gaugeLevel, color: levelColor }}>
              {displayLevel.toUpperCase()} RISK
            </span>
          </div>
        </div>

        {/* Read-Only Assessment Summary Section */}
        <div style={styles.readOnlySummaryBox}>
          <div style={styles.summaryGrid}>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Assessment ID</span>
              <span style={styles.summaryVal}>{record._id || record.assessmentId || "N/A"}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Patient Name</span>
              <span style={styles.summaryVal}>{patientName}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Age / Sex</span>
              <span style={styles.summaryVal}>{record.age ? `${record.age} Yrs` : "N/A"} / {record.gender || "N/A"}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Village</span>
              <span style={styles.summaryVal}>{village}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Patient Type</span>
              <span style={styles.summaryVal}>{patientType}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Risk Level</span>
              <span style={{ ...styles.summaryVal, color: levelColor, fontWeight: "800" }}>{displayLevel} Risk</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Risk Score</span>
              <span style={{ ...styles.summaryVal, color: levelColor, fontWeight: "800" }}>{overallScore}%</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Model Engine</span>
              <span style={styles.summaryVal}>{record.modelVersion || assessment.modelVersion || "1.0.0-RandomForest"}</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Worker ID</span>
              <span style={styles.summaryVal}>{record.workerId || workerId}</span>
            </div>
            <div style={styles.summaryItemColSpan}>
              <span style={styles.summaryLabel}>Clinical Parameters Analyzed</span>
              <span style={styles.summaryVal}>
                BP: {record.systolic || "120"}/{record.diastolic || "80"} mmHg • Sugar: {record.sugar || "95"} mg/dL • Hb: {record.hb || "12.0"} g/dL • BMI: {record.bmi || assessment.bmi || "22.0"} kg/m²
              </span>
            </div>
            <div style={styles.summaryItemColSpan}>
              <span style={styles.summaryLabel}>Possible Condition</span>
              <span style={styles.summaryVal}>{possibleCondition}</span>
            </div>
            <div style={styles.summaryItemColSpan}>
              <span style={styles.summaryLabel}>Recommendation</span>
              <span style={styles.summaryVal}>{recommendation}</span>
            </div>
          </div>
        </div>

        {/* Risk Categories Grid */}
        <div style={styles.riskGrid}>
          {riskCategories.map((cat, idx) => {
            const level = cat.data?.level || "Low";
            const score = cat.data?.score || (level === "High" ? 85 : (level === "Moderate" || level === "Medium" ? 50 : 15));

            let barColor = "#4CAF50";
            if (level === "High" || level === "Very High" || level === "HIGH") barColor = "#F44336";
            else if (level === "Moderate" || level === "Medium" || level === "MODERATE") barColor = "#FF9800";

            return (
              <div key={idx} style={styles.riskItem}>
                <div style={styles.itemHeader}>
                  <span style={styles.catName}>
                    {cat.icon} {cat.name}
                  </span>
                  <span style={{ ...styles.catLevel, color: barColor }}>{level}</span>
                </div>
                <div style={styles.track}>
                  <div style={{ ...styles.fill, width: `${score}%`, backgroundColor: barColor }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Priority & Referral Recommendations Box */}
        <div style={styles.referralBox}>
          <div>
            <div style={styles.refLabel}>PRIORITY LEVEL & REFERRAL ACTION</div>
            <div style={styles.refVal}>{record.priority || assessment.priority || (normalizedLevel === "HIGH" ? "Urgent Referral Required" : "Routine Preventive Health Checkup")}</div>
            <div style={styles.refText}>{record.referral || assessment.referral || (normalizedLevel === "HIGH" ? "Refer to Primary Health Center (PHC)" : "Continue regular community health checkups")}</div>
          </div>
          <div style={styles.followupTag}>
            <FiCalendar style={{ marginRight: "4px" }} /> Next Follow-up: {record.nextFollowup || assessment.nextFollowup || "30 Days"}
          </div>
        </div>

        {/* Clinical Observations */}
        {assessment.observations && assessment.observations.length > 0 && (
          <div style={styles.observationsBox}>
            <h4 style={styles.boxTitle}>Clinical Observations & Factors</h4>
            <ul style={styles.list}>
              {assessment.observations.map((obs, i) => (
                <li key={i}>{obs}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Preventive Recommendations */}
        <div style={styles.recommendationsBox}>
          <h4 style={styles.boxTitle}>Preventive Healthcare Guidance</h4>
          <ul style={styles.list}>
            {(assessment.recommendations || [recommendation]).map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>

        {/* Actions Footer */}
        <div style={styles.footerRow}>
          <Button variant="outline" size="md" onClick={onClose}>
            Close Report
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<FiFileText />}
            onClick={() => exportRiskReportPDF(record, workerId)}
          >
            Export PDF Risk Report
          </Button>
        </div>
      </div>
    </Modal>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  disclaimerBox: {
    backgroundColor: "#FFF3E0",
    border: "1px solid #FFE0B2",
    borderRadius: "8px",
    padding: "10px 14px",
    fontSize: "12px",
    fontWeight: "700",
    color: "#E65100",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  demographicsCard: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F4F8FC",
    padding: "16px 20px",
    borderRadius: "12px",
    border: "1px solid #CFD8DC",
  },
  readOnlySummaryBox: {
    backgroundColor: "#FFFFFF",
    padding: "14px 18px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
  },
  summaryItem: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  summaryItemColSpan: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    gridColumn: "1 / -1",
  },
  summaryLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#78909C",
    textTransform: "uppercase",
    letterSpacing: "0.4px",
  },
  summaryVal: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#263238",
  },
  patientInfo: {
    flex: 1,
  },
  patientTitle: {
    margin: "0 0 4px 0",
    fontSize: "18px",
    fontWeight: "800",
    color: "#0D47A1",
  },
  metaRow: {
    display: "flex",
    gap: "16px",
    fontSize: "12px",
    color: "#546E7A",
    fontWeight: "600",
    marginBottom: "6px",
    flexWrap: "wrap",
  },
  vitalsSummary: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#1565C0",
  },
  gaugeBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px 18px",
    borderRadius: "14px",
    border: "2px solid",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  },
  gaugeVal: {
    fontSize: "26px",
    fontWeight: "900",
    lineHeight: "1",
  },
  gaugeLevel: {
    fontSize: "10px",
    fontWeight: "800",
    marginTop: "2px",
  },
  riskGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
  },
  riskItem: {
    backgroundColor: "#FFFFFF",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #ECEFF1",
  },
  itemHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  catName: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#37474F",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  catLevel: {
    fontSize: "11px",
    fontWeight: "800",
  },
  track: {
    height: "6px",
    backgroundColor: "#ECEFF1",
    borderRadius: "3px",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: "3px",
    transition: "width 0.3s ease",
  },
  referralBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#E3F2FD",
    padding: "14px 18px",
    borderRadius: "10px",
    border: "1px solid #BBDEFB",
  },
  refLabel: {
    fontSize: "10px",
    fontWeight: "800",
    color: "#1565C0",
    letterSpacing: "0.5px",
  },
  refVal: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#0D47A1",
  },
  refText: {
    fontSize: "12px",
    color: "#37474F",
  },
  followupTag: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#1565C0",
    backgroundColor: "#FFFFFF",
    padding: "6px 12px",
    borderRadius: "8px",
    display: "inline-flex",
    alignItems: "center",
  },
  observationsBox: {
    backgroundColor: "#FFFFFF",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
  },
  recommendationsBox: {
    backgroundColor: "#FFFFFF",
    padding: "14px",
    borderRadius: "10px",
    border: "1px solid #ECEFF1",
  },
  boxTitle: {
    margin: "0 0 6px 0",
    fontSize: "13px",
    fontWeight: "800",
    color: "#0D47A1",
  },
  list: {
    margin: 0,
    paddingLeft: "18px",
    fontSize: "12px",
    color: "#37474F",
    lineHeight: "1.5",
  },
  footerRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "12px",
    borderTop: "1px solid #ECEFF1",
  },
};

export default AiRiskReportModal;
