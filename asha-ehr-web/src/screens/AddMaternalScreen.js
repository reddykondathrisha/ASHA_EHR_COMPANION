import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiHeart, FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import Toast from "../components/reports/Toast";
import { handleFormSave } from "../utils/offlineEngine";
import { API_BASE_URL } from "../config";

function AddMaternalScreen() {
  const navigate = useNavigate();

  const [motherName, setMotherName] = useState("");
  const [age, setAge] = useState("");
  const [village, setVillage] = useState("");
  const [mobile, setMobile] = useState("");
  const [pregnancyMonth, setPregnancyMonth] = useState("5");
  const [lmp, setLmp] = useState("");
  const [edd, setEdd] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [weight, setWeight] = useState("");
  const [bloodPressure, setBloodPressure] = useState("120/80");
  const [hemoglobin, setHemoglobin] = useState("11.5");
  const [ancVisits, setAncVisits] = useState("1");
  const [ironTablets, setIronTablets] = useState("Yes");
  const [highRisk, setHighRisk] = useState("No");
  const [remarks, setRemarks] = useState("");

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });
  const [errors, setErrors] = useState({});

  const handleLmpChange = (val) => {
    setLmp(val);
    if (val) {
      const lmpDate = new Date(val);
      if (!isNaN(lmpDate.getTime())) {
        const eddDate = new Date(lmpDate.getTime() + 280 * 24 * 60 * 60 * 1000);
        setEdd(eddDate.toISOString().split("T")[0]);
      }
    }
  };

  const validate = () => {
    const errs = {};
    if (!motherName.trim()) errs.motherName = "Mother Name is required";
    if (!age || Number(age) < 14 || Number(age) > 55) errs.age = "Valid Age (14-55) is required";
    if (!village.trim()) errs.village = "Village name is required";
    if (!mobile.trim() || !/^\d{10}$/.test(mobile.trim())) errs.mobile = "Valid 10-digit mobile number required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const saveMaternal = async (e) => {
    e.preventDefault();

    if (!validate()) {
      setToast({ message: "Please fill all mandatory fields marked with *", type: "error" });
      return;
    }

    const payload = {
      workerId: localStorage.getItem("workerId") || "ASH-1001",
      motherName: motherName.trim(),
      age: Number(age),
      village: village.trim(),
      mobile: mobile.trim(),
      pregnancyMonth: Number(pregnancyMonth),
      lmp,
      edd,
      bloodGroup,
      weight: Number(weight) || 0,
      bloodPressure,
      hemoglobin: Number(hemoglobin) || 0,
      ancVisits: Number(ancVisits) || 0,
      ironTablets: ironTablets === "Yes",
      highRisk: highRisk === "Yes",
      remarks: remarks.trim(),
      createdAt: new Date().toISOString(),
    };

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const authConfig = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const result = await handleFormSave({
        category: "maternal_health",
        onlineEndpoint: `${API_BASE_URL}/add-maternal`,
        payload,
        title: "Maternal Health Registration",
        patientName: motherName.trim(),
        authHeaders: authConfig,
      });

      if (result.isOffline) {
        setToast({ message: "Saved Offline. Record queued in IndexedDB.", type: "warning" });
      } else {
        setToast({ message: "Maternal record added successfully.", type: "success" });
      }
      setTimeout(() => navigate("/maternal", { state: { refresh: true } }), 1000);
    } catch (error) {
      console.error(error);
      setToast({ message: "Failed to Save Record", type: "error" });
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
            <FiHeart style={styles.titleIcon} />
            <h1 style={styles.title}>Register Pregnant Woman</h1>
          </div>
        </div>

        <form onSubmit={saveMaternal} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Mother Name *</label>
            <input
              type="text"
              placeholder="e.g. Sunita Devi"
              value={motherName}
              onChange={(e) => setMotherName(e.target.value)}
              style={{ ...styles.input, ...(errors.motherName ? styles.inputErr : {}) }}
            />
            {errors.motherName && <span style={styles.errText}>{errors.motherName}</span>}
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Age (years) *</label>
              <input
                type="number"
                placeholder="e.g. 24"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                style={{ ...styles.input, ...(errors.age ? styles.inputErr : {}) }}
              />
              {errors.age && <span style={styles.errText}>{errors.age}</span>}
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Mobile Number *</label>
              <input
                type="text"
                placeholder="e.g. 9876543210"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                style={{ ...styles.input, ...(errors.mobile ? styles.inputErr : {}) }}
              />
              {errors.mobile && <span style={styles.errText}>{errors.mobile}</span>}
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Village *</label>
              <input
                type="text"
                placeholder="e.g. Rampur"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                style={{ ...styles.input, ...(errors.village ? styles.inputErr : {}) }}
              />
              {errors.village && <span style={styles.errText}>{errors.village}</span>}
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
                onChange={(e) => handleLmpChange(e.target.value)}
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
                placeholder="e.g. 54"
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
                placeholder="120/80"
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
                placeholder="11.5"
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
            <label style={styles.label}>Clinical Remarks</label>
            <textarea
              rows={3}
              placeholder="Enter notes..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              style={styles.textarea}
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            <FiCheckCircle style={{ marginRight: 8 }} /> {loading ? "Saving Record..." : "Save Maternal Record"}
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
  inputErr: {
    borderColor: "#D32F2F",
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
  errText: {
    fontSize: "11px",
    color: "#D32F2F",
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

export default AddMaternalScreen;