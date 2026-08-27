import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useLocation, useNavigate } from "react-router-dom";
import { FiEdit, FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import Toast from "../components/reports/Toast";

function EditMaternalScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const mother = location.state || {};

  const [motherName, setMotherName] = useState(mother.motherName || mother.name || "");
  const [age, setAge] = useState(mother.age || "");
  const [village, setVillage] = useState(mother.village || "");
  const [mobile, setMobile] = useState(mother.mobile || mother.phone || "");
  const [pregnancyMonth, setPregnancyMonth] = useState(mother.pregnancyMonth || "5");
  const [lmp, setLmp] = useState(mother.lmp || "");
  const [edd, setEdd] = useState(mother.edd || "");
  const [bloodGroup, setBloodGroup] = useState(mother.bloodGroup || "O+");
  const [weight, setWeight] = useState(mother.weight || "");
  const [bloodPressure, setBloodPressure] = useState(mother.bloodPressure || "120/80");
  const [hemoglobin, setHemoglobin] = useState(mother.hemoglobin || "11.5");
  const [ancVisits, setAncVisits] = useState(mother.ancVisits || "1");
  const [ironTablets, setIronTablets] = useState(mother.ironTablets ? "Yes" : "No");
  const [highRisk, setHighRisk] = useState(mother.highRisk ? "Yes" : "No");
  const [remarks, setRemarks] = useState(mother.remarks || "");

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const updateMaternal = async (e) => {
    e.preventDefault();
    if (!motherName || !age || !village || !mobile) {
      setToast({ message: "Please fill in all required fields", type: "error" });
      return;
    }

    const updatedMother = {
      motherName,
      age: Number(age),
      village,
      mobile,
      pregnancyMonth: Number(pregnancyMonth),
      lmp,
      edd,
      bloodGroup,
      weight: Number(weight),
      bloodPressure,
      hemoglobin: Number(hemoglobin),
      ancVisits: Number(ancVisits),
      ironTablets: ironTablets === "Yes",
      highRisk: highRisk === "Yes",
      remarks,
      updatedAt: new Date().toISOString(),
    };

    setLoading(true);

    try {
      await axios.put(`${API_BASE_URL}/update-maternal/${mother._id}`, updatedMother);
      setToast({ message: "Maternal Record Updated Successfully!", type: "success" });
      setTimeout(() => navigate("/maternal"), 1500);
    } catch (error) {
      console.error(error);
      setToast({ message: "Failed to Update Record", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />

      <div style={styles.card}>
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate("/maternal")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Maternal Dashboard
          </button>
          <div style={styles.titleRow}>
            <FiEdit style={styles.titleIcon} />
            <h1 style={styles.title}>Edit Maternal Record</h1>
          </div>
        </div>

        <form onSubmit={updateMaternal} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Mother Name *</label>
            <input
              type="text"
              value={motherName}
              onChange={(e) => setMotherName(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Age (years) *</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Mobile Number *</label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Village *</label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Pregnancy Month</label>
              <select
                value={pregnancyMonth}
                onChange={(e) => setPregnancyMonth(e.target.value)}
                style={styles.select}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                  <option key={m} value={m}>
                    Month {m} (~Week {m * 4})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Last Menstrual Period (LMP)</label>
              <input
                type="date"
                value={lmp}
                onChange={(e) => setLmp(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Expected Delivery Date (EDD)</label>
              <input
                type="date"
                value={edd}
                onChange={(e) => setEdd(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Blood Group</label>
              <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} style={styles.select}>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Blood Pressure</label>
              <input
                type="text"
                value={bloodPressure}
                onChange={(e) => setBloodPressure(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Hemoglobin (g/dL)</label>
              <input
                type="number"
                step="0.1"
                value={hemoglobin}
                onChange={(e) => setHemoglobin(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>ANC Visits Completed</label>
              <select value={ancVisits} onChange={(e) => setAncVisits(e.target.value)} style={styles.select}>
                <option value="0">0 Visits</option>
                <option value="1">1 Visit</option>
                <option value="2">2 Visits</option>
                <option value="3">3 Visits</option>
                <option value="4">4 Visits (Full)</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Iron Tablets Issued</label>
              <select value={ironTablets} onChange={(e) => setIronTablets(e.target.value)} style={styles.select}>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>High Risk Pregnancy Flag</label>
            <select
              value={highRisk}
              onChange={(e) => setHighRisk(e.target.value)}
              style={{
                ...styles.select,
                backgroundColor: highRisk === "Yes" ? "#FFEBEE" : "#E8F5E9",
                color: highRisk === "Yes" ? "#D32F2F" : "#2E7D32",
                fontWeight: "700",
              }}
            >
              <option value="No">No - Normal Pregnancy</option>
              <option value="Yes">Yes - High Risk Pregnancy</option>
            </select>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Remarks</label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              style={styles.textarea}
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            <FiCheckCircle style={{ marginRight: 8 }} /> {loading ? "Updating..." : "Update Maternal Record"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F4F8FC",
    padding: "24px",
    fontFamily: "'Inter', sans-serif",
  },
  card: {
    backgroundColor: "white",
    padding: "36px",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "640px",
    boxShadow: "0px 8px 30px rgba(0,0,0,0.06)",
    border: "1px solid #ECEFF1",
  },
  header: {
    marginBottom: "24px",
  },
  backBtn: {
    background: "transparent",
    border: "none",
    color: "#C2185B",
    fontWeight: "600",
    fontSize: "14px",
    cursor: "pointer",
    marginBottom: "12px",
    display: "inline-flex",
    alignItems: "center",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  titleIcon: {
    fontSize: "24px",
    color: "#C2185B",
  },
  title: {
    margin: 0,
    color: "#0D47A1",
    fontSize: "24px",
    fontWeight: "700",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#455A64",
  },
  input: {
    padding: "11px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    outline: "none",
    backgroundColor: "#FAFAFA",
  },
  select: {
    padding: "11px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
  },
  textarea: {
    padding: "11px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    resize: "vertical",
  },
  button: {
    padding: "14px",
    backgroundColor: "#C2185B",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer",
    marginTop: "10px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(194, 24, 91, 0.25)",
  },
};

export default EditMaternalScreen;