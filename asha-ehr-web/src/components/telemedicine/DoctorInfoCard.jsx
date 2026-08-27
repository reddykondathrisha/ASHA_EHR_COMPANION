import React from "react";
import { FaUserMd, FaBriefcaseMedical, FaHospital, FaCheckCircle, FaStar } from "react-icons/fa";

const DoctorInfoCard = ({ formData, handleChange }) => {
  const doctorsList = [
    { name: "Dr. Priya Sharma", spec: "General Physician", hosp: "District Hospital" },
    { name: "Dr. Rajesh Verma", spec: "Pediatric Specialist", hosp: "Community Health Center" },
    { name: "Dr. Ananya Das", spec: "Obstetrician & Gynecologist", hosp: "District Women Hospital" },
    { name: "Dr. Vikram Seth", spec: "Cardiologist & Internal Med", hosp: "Regional Medical Center" }
  ];

  const handleSelectDoctor = (e) => {
    const selectedName = e.target.value;
    const doc = doctorsList.find((d) => d.name === selectedName);
    if (doc) {
      handleChange({ target: { name: "doctorName", value: doc.name } });
      handleChange({ target: { name: "specialization", value: doc.spec } });
      handleChange({ target: { name: "hospital", value: doc.hosp } });
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.headerTitleGroup}>
          <div style={styles.headerIcon}>
            <FaUserMd size={18} color="#1976D2" />
          </div>
          <h3 style={styles.title}>Assigned Tele-Doctor</h3>
        </div>
        <span style={styles.statusBadge}>
          <FaCheckCircle color="#2E7D32" size={12} style={{ marginRight: "4px" }} /> Available Online
        </span>
      </div>

      <div style={styles.body}>
        {/* Doctor Select */}
        <div style={styles.fieldGroup}>
          <label style={styles.label}>Select Telemedicine Specialist</label>
          <select
            name="doctorName"
            value={formData.doctorName || "Dr. Priya Sharma"}
            onChange={handleSelectDoctor}
            style={styles.select}
          >
            {doctorsList.map((doc, idx) => (
              <option key={idx} value={doc.name}>
                {doc.name} — {doc.spec} ({doc.hosp})
              </option>
            ))}
          </select>
        </div>

        {/* Doctor Info Card Summary */}
        <div style={styles.doctorProfileCard}>
          <div style={styles.avatarCircle}>
            <FaUserMd size={28} color="#1976D2" />
          </div>
          <div style={styles.doctorDetails}>
            <div style={styles.doctorNameRow}>
              <h4 style={styles.doctorName}>{formData.doctorName || "Dr. Priya Sharma"}</h4>
              <span style={styles.ratingBadge}>
                <FaStar color="#FFA000" size={10} style={{ marginRight: "3px" }} /> 4.9
              </span>
            </div>

            <p style={styles.specText}>
              <FaBriefcaseMedical size={11} color="#0288D1" style={{ marginRight: "5px" }} />
              {formData.specialization || "General Physician"}
            </p>

            <p style={styles.hospText}>
              <FaHospital size={11} color="#78909C" style={{ marginRight: "5px" }} />
              {formData.hospital || "Government District Hospital"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "24px",
    border: "1px solid #E3EBEF",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
    marginBottom: "24px"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "1px solid #F0F4F8"
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  headerIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    fontSize: "17px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0
  },
  statusBadge: {
    backgroundColor: "#E8F5E9",
    color: "#2E7D32",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "700",
    display: "inline-flex",
    alignItems: "center"
  },
  body: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#37474F"
  },
  select: {
    width: "100%",
    padding: "11px 14px",
    borderRadius: "10px",
    border: "1.5px solid #CFD8DC",
    fontSize: "13.5px",
    color: "#263238",
    backgroundColor: "#FAFCFE",
    cursor: "pointer",
    outline: "none"
  },
  doctorProfileCard: {
    backgroundColor: "#F4F8FC",
    borderRadius: "12px",
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: "16px",
    border: "1px solid #E3EBEF"
  },
  avatarCircle: {
    width: "52px",
    height: "52px",
    borderRadius: "50%",
    backgroundColor: "#E3F2FD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(25, 118, 210, 0.15)"
  },
  doctorDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    flex: 1
  },
  doctorNameRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between"
  },
  doctorName: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0
  },
  ratingBadge: {
    backgroundColor: "#FFF8E1",
    color: "#F57F17",
    padding: "2px 6px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "700"
  },
  specText: {
    fontSize: "12.5px",
    fontWeight: "600",
    color: "#0288D1",
    margin: 0,
    display: "flex",
    alignItems: "center"
  },
  hospText: {
    fontSize: "12px",
    color: "#64748B",
    margin: 0,
    display: "flex",
    alignItems: "center"
  }
};

export default DoctorInfoCard;
