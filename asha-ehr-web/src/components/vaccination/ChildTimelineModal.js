import React from "react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import {
  FiCheckCircle,
  FiClock,
  FiShield,
  FiCalendar,
  FiMapPin,
  FiUser,
} from "react-icons/fi";

const UIP_SCHEDULE = [
  {
    milestone: "At Birth",
    ageLabel: "Birth",
    vaccines: [
      { name: "BCG", desc: "Tuberculosis Prevention" },
      { name: "OPV 0", desc: "Oral Polio Vaccine Birth Dose" },
      { name: "Hepatitis B", desc: "HepB Birth Dose within 24 hrs" },
    ],
  },
  {
    milestone: "6 Weeks",
    ageLabel: "1.5 Months",
    vaccines: [
      { name: "OPV 1", desc: "Oral Polio Dose 1" },
      { name: "Pentavalent 1", desc: "DPT + HepB + Hib" },
      { name: "IPV 1", desc: "Inactivated Polio Vaccine 1" },
      { name: "Rotavirus 1", desc: "Rotavirus Diarrhea Dose 1" },
    ],
  },
  {
    milestone: "10 Weeks",
    ageLabel: "2.5 Months",
    vaccines: [
      { name: "OPV 2", desc: "Oral Polio Dose 2" },
      { name: "Pentavalent 2", desc: "DPT + HepB + Hib" },
      { name: "Rotavirus 2", desc: "Rotavirus Diarrhea Dose 2" },
    ],
  },
  {
    milestone: "14 Weeks",
    ageLabel: "3.5 Months",
    vaccines: [
      { name: "OPV 3", desc: "Oral Polio Dose 3" },
      { name: "Pentavalent 3", desc: "DPT + HepB + Hib" },
      { name: "IPV 2", desc: "Inactivated Polio Vaccine 2" },
      { name: "Rotavirus 3", desc: "Rotavirus Diarrhea Dose 3" },
    ],
  },
  {
    milestone: "9 Months",
    ageLabel: "9 Months Completed",
    vaccines: [
      { name: "MR 1", desc: "Measles & Rubella 1st Dose" },
      { name: "JE 1", desc: "Japanese Encephalitis 1 (Endemic districts)" },
      { name: "Vitamin A", desc: "1st Dose (1 Lakh IU)" },
    ],
  },
  {
    milestone: "16-24 Months",
    ageLabel: "1.5 to 2 Years",
    vaccines: [
      { name: "MR 2", desc: "Measles & Rubella 2nd Dose" },
      { name: "JE 2", desc: "Japanese Encephalitis 2" },
      { name: "DPT Booster 1", desc: "DPT 1st Booster" },
      { name: "OPV Booster", desc: "Polio Booster" },
    ],
  },
  {
    milestone: "5-6 Years",
    ageLabel: "School Entry Age",
    vaccines: [{ name: "DPT Booster 2", desc: "DPT 2nd Booster" }],
  },
];

const ChildTimelineModal = ({ show, onClose, childRecord, allVaccinations = [] }) => {
  if (!childRecord) return null;

  const childName = childRecord.childName || childRecord.patientName || "Child";
  const parentName = childRecord.parentName || childRecord.motherName || "N/A";
  const village = childRecord.village || "N/A";

  // Filter child's completed vaccines
  const childVaccines = allVaccinations.filter((v) => {
    const vName = (v.childName || v.patientName || "").toLowerCase();
    const targetName = childName.toLowerCase();
    return vName === targetName || (v.patientId && v.patientId === childRecord.patientId);
  });

  const completedSet = new Set(
    childVaccines
      .filter((v) => v.status === "Completed" || v.administeredDate || v.vaccinationDate)
      .map((v) => (v.vaccineName || v.vaccine || "").toLowerCase())
  );

  let totalVaccinesCount = 0;
  let completedCount = 0;

  UIP_SCHEDULE.forEach((m) => {
    m.vaccines.forEach((v) => {
      totalVaccinesCount++;
      if (completedSet.has(v.name.toLowerCase())) {
        completedCount++;
      }
    });
  });

  const completionPercentage = Math.round((completedCount / totalVaccinesCount) * 100) || 0;

  return (
    <Modal
      show={show}
      onClose={onClose}
      title="Universal Immunization Programme (UIP) Timeline"
      maxWidth="780px"
    >
      <div style={styles.container}>
        {/* Child Demographics Header */}
        <div style={styles.childCard}>
          <div style={styles.avatarBadge}>
            <FiShield style={{ fontSize: "28px", color: "#1976D2" }} />
          </div>
          <div style={styles.childMeta}>
            <h3 style={styles.childTitle}>{childName}</h3>
            <div style={styles.metaRow}>
              <span>
                <FiUser style={{ marginRight: "4px" }} /> Parent: {parentName}
              </span>
              <span>
                <FiMapPin style={{ marginRight: "4px" }} /> Village: {village}
              </span>
              <span>
                <FiCalendar style={{ marginRight: "4px" }} /> Age: {childRecord.age || "N/A"}
              </span>
            </div>
          </div>
          <div style={styles.progressBox}>
            <span style={styles.progressVal}>{completionPercentage}%</span>
            <span style={styles.progressLbl}>UIP Completed</span>
          </div>
        </div>

        {/* Immunization Progress Bar */}
        <div style={styles.progressBarWrapper}>
          <div style={{ ...styles.progressBarFill, width: `${completionPercentage}%` }} />
        </div>

        {/* UIP Timeline Milestones */}
        <div style={styles.timelineList}>
          {UIP_SCHEDULE.map((milestone, idx) => (
            <div key={idx} style={styles.milestoneItem}>
              <div style={styles.milestoneHeader}>
                <span style={styles.milestoneTitle}>{milestone.milestone}</span>
                <span style={styles.ageBadge}>{milestone.ageLabel}</span>
              </div>

              <div style={styles.vaccineGrid}>
                {milestone.vaccines.map((vac, vIdx) => {
                  const isDone = completedSet.has(vac.name.toLowerCase());
                  return (
                    <div
                      key={vIdx}
                      style={{
                        ...styles.vaccineCard,
                        borderColor: isDone ? "#4CAF50" : "#CFD8DC",
                        backgroundColor: isDone ? "#F1F8E9" : "#FFFFFF",
                      }}
                    >
                      <div style={styles.vacHeader}>
                        <span style={styles.vacName}>{vac.name}</span>
                        {isDone ? (
                          <span style={styles.doneBadge}>
                            <FiCheckCircle style={{ marginRight: "3px" }} /> Administered
                          </span>
                        ) : (
                          <span style={styles.pendingBadge}>
                            <FiClock style={{ marginRight: "3px" }} /> Pending
                          </span>
                        )}
                      </div>
                      <p style={styles.vacDesc}>{vac.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div style={styles.footerRow}>
          <Button variant="primary" size="md" onClick={onClose}>
            Close Timeline View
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
  childCard: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F4F8FC",
    padding: "16px",
    borderRadius: "12px",
    border: "1px solid #E0E0E0",
  },
  avatarBadge: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  childMeta: {
    flex: 1,
    marginLeft: "14px",
  },
  childTitle: {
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
  },
  progressBox: {
    textAlign: "center",
    backgroundColor: "#FFFFFF",
    padding: "8px 16px",
    borderRadius: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  progressVal: {
    display: "block",
    fontSize: "20px",
    fontWeight: "800",
    color: "#2E7D32",
  },
  progressLbl: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#78909C",
  },
  progressBarWrapper: {
    height: "8px",
    backgroundColor: "#ECEFF1",
    borderRadius: "4px",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
    transition: "width 0.4s ease",
  },
  timelineList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    maxHeight: "440px",
    overflowY: "auto",
    paddingRight: "6px",
  },
  milestoneItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: "12px",
    padding: "14px 16px",
    border: "1px solid #ECEFF1",
    boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
  },
  milestoneHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
    paddingBottom: "6px",
    borderBottom: "1px dashed #CFD8DC",
  },
  milestoneTitle: {
    fontSize: "15px",
    fontWeight: "800",
    color: "#1976D2",
  },
  ageBadge: {
    fontSize: "11px",
    fontWeight: "700",
    backgroundColor: "#E3F2FD",
    color: "#1565C0",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  vaccineGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "10px",
  },
  vaccineCard: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid",
  },
  vacHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "4px",
  },
  vacName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
  },
  doneBadge: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#2E7D32",
    display: "flex",
    alignItems: "center",
  },
  pendingBadge: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#E65100",
    display: "flex",
    alignItems: "center",
  },
  vacDesc: {
    fontSize: "11px",
    color: "#78909C",
    margin: 0,
    lineHeight: "1.3",
  },
  footerRow: {
    display: "flex",
    justifyContent: "flex-end",
    paddingTop: "12px",
    borderTop: "1px solid #ECEFF1",
  },
};

export default ChildTimelineModal;
