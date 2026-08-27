import React from "react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import {
  FiShield,
  FiUser,
  FiMapPin,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiFileText,
  FiActivity,
  FiBriefcase,
  FiTag,
} from "react-icons/fi";

const VaccinationViewModal = ({ show, onClose, record, onOpenEdit }) => {
  if (!record) return null;

  const vaccinationId = record.vaccinationId || record.id || (record._id && record._id.substring(0, 8)) || "N/A";
  const childId = record.childId || record.patientId || "N/A";
  const childName = record.childName || record.patientName || "N/A";
  const motherName = record.motherName || record.parentName || "N/A";
  const village = record.village || "N/A";
  const vaccineStage = record.vaccineStage || record.doseNumber || record.dose || "Dose 1";
  const vaccineName = record.vaccineName || record.vaccine || "N/A";
  const dueDate = record.dueDate || record.scheduledDate || "N/A";
  const vaccinationDate = record.vaccinationDate || record.administeredDate || "Pending / Not Given";
  const status = record.status || "Upcoming";
  const workerId = record.workerId || "ASH-1001";
  const healthCenter = record.healthCenter || "Primary Health Center (PHC)";
  const batchNumber = record.batchNumber || "N/A";
  const administeredBy = record.administeredBy || "N/A";
  const remarks = record.remarks || "No additional remarks.";
  const createdAt = record.createdAt ? new Date(record.createdAt).toLocaleString() : "N/A";
  const updatedAt = record.updatedAt ? new Date(record.updatedAt).toLocaleString() : "N/A";

  const renderStatusBadge = (statusVal) => {
    switch (statusVal) {
      case "Completed":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#E8F5E9", color: "#2E7D32" }}>
            <FiCheckCircle style={{ marginRight: "4px" }} /> Completed
          </span>
        );
      case "Due Today":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#FFF3E0", color: "#E65100" }}>
            <FiClock style={{ marginRight: "4px" }} /> Due Today
          </span>
        );
      case "Overdue":
        return (
          <span style={{ ...styles.badge, backgroundColor: "#FFEBEE", color: "#C62828" }}>
            <FiAlertTriangle style={{ marginRight: "4px" }} /> Overdue
          </span>
        );
      case "Upcoming":
      default:
        return (
          <span style={{ ...styles.badge, backgroundColor: "#E1F5FE", color: "#0277BD" }}>
            <FiCalendar style={{ marginRight: "4px" }} /> Upcoming
          </span>
        );
    }
  };

  return (
    <Modal
      show={show}
      onClose={onClose}
      title="Vaccination Record Profile"
      maxWidth="680px"
    >
      <div style={styles.container}>
        {/* Profile Card Header */}
        <div style={styles.headerCard}>
          <div style={styles.headerLeft}>
            <div style={styles.iconBox}>
              <FiShield style={{ fontSize: "28px", color: "#1976D2" }} />
            </div>
            <div>
              <div style={styles.idRow}>
                <span style={styles.vaxIdTag}>ID: {vaccinationId}</span>
                {renderStatusBadge(status)}
              </div>
              <h2 style={styles.childNameTitle}>{childName}</h2>
              <p style={styles.childMeta}>
                Child ID: <strong>{childId}</strong> | Village: <strong>{village}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div style={styles.sectionTitle}>Vaccination & Medical Metadata</div>
        <div style={styles.grid2}>
          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiUser style={styles.infoIcon} /> Mother / Parent Name
            </span>
            <span style={styles.infoVal}>{motherName}</span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiMapPin style={styles.infoIcon} /> Village / Location
            </span>
            <span style={styles.infoVal}>{village}</span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiTag style={styles.infoIcon} /> Vaccine Name
            </span>
            <span style={{ ...styles.infoVal, color: "#1976D2", fontWeight: "700" }}>
              {vaccineName}
            </span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiActivity style={styles.infoIcon} /> Vaccine Stage / Dose
            </span>
            <span style={styles.infoVal}>{vaccineStage}</span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiCalendar style={styles.infoIcon} /> Scheduled Due Date
            </span>
            <span style={{ ...styles.infoVal, color: "#D84315" }}>{dueDate}</span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiCheckCircle style={styles.infoIcon} /> Vaccination Date
            </span>
            <span style={{ ...styles.infoVal, color: vaccinationDate.includes("Pending") ? "#78909C" : "#2E7D32" }}>
              {vaccinationDate}
            </span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiBriefcase style={styles.infoIcon} /> Health Center / PHC
            </span>
            <span style={styles.infoVal}>{healthCenter}</span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiTag style={styles.infoIcon} /> Vaccine Batch Number
            </span>
            <span style={styles.infoVal}>{batchNumber}</span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiUser style={styles.infoIcon} /> Administered By
            </span>
            <span style={styles.infoVal}>{administeredBy}</span>
          </div>

          <div style={styles.infoBox}>
            <span style={styles.infoLabel}>
              <FiUser style={styles.infoIcon} /> ASHA Worker ID
            </span>
            <span style={styles.infoVal}>{workerId}</span>
          </div>
        </div>

        {/* Remarks */}
        <div style={styles.remarksBox}>
          <span style={styles.infoLabel}>
            <FiFileText style={styles.infoIcon} /> Remarks & Clinical Notes
          </span>
          <p style={styles.remarksText}>{remarks}</p>
        </div>

        {/* Audit Timestamps */}
        <div style={styles.auditRow}>
          <span>Created: {createdAt}</span>
          <span>Last Updated: {updatedAt}</span>
        </div>

        {/* Footer Actions */}
        <div style={styles.footerRow}>
          <Button variant="outline" size="md" onClick={onClose}>
            Close
          </Button>
          {onOpenEdit && (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                onClose();
                onOpenEdit(record);
              }}
            >
              Edit Record
            </Button>
          )}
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
  headerCard: {
    backgroundColor: "#F4F8FC",
    borderRadius: "12px",
    padding: "16px",
    border: "1px solid #E0E0E0",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconBox: {
    width: "52px",
    height: "52px",
    borderRadius: "12px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  idRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "4px",
  },
  vaxIdTag: {
    fontSize: "12px",
    fontWeight: "700",
    fontFamily: "monospace",
    backgroundColor: "#ECEFF1",
    padding: "2px 8px",
    borderRadius: "6px",
    color: "#37474F",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "3px 10px",
    borderRadius: "16px",
    fontSize: "12px",
    fontWeight: "700",
  },
  childNameTitle: {
    fontSize: "20px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: "0 0 2px 0",
  },
  childMeta: {
    fontSize: "12px",
    color: "#546E7A",
    margin: 0,
  },
  sectionTitle: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#1976D2",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginTop: "4px",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  infoBox: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #ECEFF1",
    borderRadius: "10px",
    padding: "10px 14px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  infoLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#78909C",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  infoIcon: {
    fontSize: "13px",
    color: "#1976D2",
  },
  infoVal: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#263238",
  },
  remarksBox: {
    backgroundColor: "#FAF9F6",
    border: "1px solid #E0E0E0",
    borderRadius: "10px",
    padding: "12px 14px",
  },
  remarksText: {
    fontSize: "13px",
    color: "#37474F",
    margin: "6px 0 0 0",
    lineHeight: "1.4",
  },
  auditRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11px",
    color: "#90A4AE",
    borderTop: "1px solid #ECEFF1",
    paddingTop: "8px",
  },
  footerRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "10px",
    borderTop: "1px solid #ECEFF1",
  },
};

export default VaccinationViewModal;
