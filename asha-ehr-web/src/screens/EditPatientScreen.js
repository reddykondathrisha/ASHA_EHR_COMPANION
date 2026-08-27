import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle, FiUploadCloud } from "react-icons/fi";
import Toast from "../components/ui/Toast";


function EditPatientScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const patientIdFromQuery = searchParams.get("id") || searchParams.get("patientId");

  const existingPatient = location.state?.patient || null;

  const [patientId, setPatientId] = useState("");
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [pregnancyStatus, setPregnancyStatus] = useState("Not Pregnant");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [mobileNumber, setMobileNumber] = useState("");
  const [village, setVillage] = useState("");
  const [address, setAddress] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [allergies, setAllergies] = useState("");
  const [currentMedications, setCurrentMedications] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);
  const [status, setStatus] = useState("Active");

  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  const fetchPatient = useCallback(async (id) => {
    try {
      setLoading(true);
      const authConfig = getAuthHeaders();
      const res = await axios.get(`${API_BASE_URL}/patients/${id}`, authConfig);
      if (res.data) {
        populateFields(res.data);
      }
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to load patient record.", type: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (existingPatient) {
      populateFields(existingPatient);
    } else if (patientIdFromQuery) {
      fetchPatient(patientIdFromQuery);
    }
  }, [existingPatient, patientIdFromQuery, fetchPatient]);


  const populateFields = (p) => {
    setPatientId(p.patientId || p._id || "");
    setPatientName(p.patientName || p.name || `${p.firstName || ""} ${p.lastName || ""}`.trim());
    setAge(p.age || "");
    setGender(p.gender || "Female");
    setPregnancyStatus(p.pregnancyStatus || (p.isPregnant ? "Pregnant" : "Not Pregnant"));
    setBloodGroup(p.bloodGroup || "O+");
    setMobileNumber(p.mobileNumber || p.phone || "");
    setVillage(p.village || "");
    setAddress(p.address || "");
    setMedicalHistory(p.medicalHistory || "");
    setAllergies(p.allergies || "");
    setCurrentMedications(p.currentMedications || "");
    setEmergencyContact(p.emergencyContact || "");
    setPhotoUrl(p.photoUrl || "");
    if (p.photoUrl) setPhotoPreview(p.photoUrl);
    setStatus(p.status || "Active");
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPhotoPreview(URL.createObjectURL(file));
    setUploadingPhoto(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const authConfig = getAuthHeaders();
      const res = await axios.post(`${API_BASE_URL}/patients/upload-photo`, formData, {
        headers: {
          ...authConfig.headers,
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.data && res.data.photoUrl) {
        setPhotoUrl(res.data.photoUrl);
        setToast({ message: "Updated photo uploaded!", type: "success" });
      }
    } catch (err) {
      console.error(err);
      setToast({ message: "Photo upload failed.", type: "warning" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!patientName.trim() || !age || !village.trim()) {
      setToast({ message: "Please fill in required fields.", type: "error" });
      return;
    }

    setLoading(true);

    const updatedData = {
      patientId,
      patientName: patientName.trim(),
      name: patientName.trim(),
      firstName: patientName.trim(),
      age: Number(age),
      gender,
      pregnancyStatus: gender === "Female" ? pregnancyStatus : "Not Pregnant",
      isPregnant: gender === "Female" && pregnancyStatus === "Pregnant",
      bloodGroup,
      mobileNumber: mobileNumber.trim(),
      phone: mobileNumber.trim(),
      village: village.trim(),
      address: address.trim(),
      medicalHistory: medicalHistory.trim(),
      allergies: allergies.trim(),
      currentMedications: currentMedications.trim(),
      emergencyContact: emergencyContact.trim(),
      photoUrl,
      status,
    };

    try {
      const authConfig = getAuthHeaders();
      await axios.put(`${API_BASE_URL}/patients/${patientId}`, updatedData, authConfig);
      setToast({ message: "Patient updated successfully!", type: "success" });
      setTimeout(() => navigate("/patients"), 1200);
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to update patient.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container} className="page-container-responsive">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "info" })} />

      <div style={styles.card} className="card-responsive">
        <div style={styles.header}>
          <button style={styles.backBtn} onClick={() => navigate("/patients")}>
            <FiArrowLeft style={{ marginRight: 6 }} /> Back to Patients
          </button>
          <h2 style={styles.title}>Edit Patient Record ({patientId})</h2>
        </div>

        <form onSubmit={handleUpdate} style={styles.form}>
          <div style={styles.grid2} className="form-grid-2">
            {/* Patient ID (Read-only) */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Patient ID (Read-Only)</label>
              <input type="text" value={patientId} readOnly style={styles.readOnlyInput} />
            </div>

            {/* Patient Name */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Patient Name *</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            {/* Age */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Age *</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            {/* Gender */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Gender *</label>
              <select
                value={gender}
                onChange={(e) => {
                  const val = e.target.value;
                  setGender(val);
                  if (val !== "Female") setPregnancyStatus("Not Pregnant");
                }}
                style={styles.select}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Pregnancy Status */}
            {gender === "Female" && (
              <div style={styles.formGroup}>
                <label style={styles.label}>Pregnancy Status *</label>
                <select
                  value={pregnancyStatus}
                  onChange={(e) => setPregnancyStatus(e.target.value)}
                  style={styles.select}
                >
                  <option value="Not Pregnant">Not Pregnant</option>
                  <option value="Pregnant">Pregnant</option>
                </select>
              </div>
            )}

            {/* Blood Group */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Blood Group</label>
              <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} style={styles.select}>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
              </select>
            </div>

            {/* Mobile Number */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Mobile Number *</label>
              <input
                type="text"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            {/* Village */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Village *</label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            {/* Status */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} style={styles.select}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Address */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Address</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={styles.textarea}
            />
          </div>

          {/* Medical History */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Medical History</label>
            <textarea
              rows={2}
              value={medicalHistory}
              onChange={(e) => setMedicalHistory(e.target.value)}
              style={styles.textarea}
            />
          </div>

          <div style={styles.grid2} className="form-grid-2">
            {/* Allergies */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Allergies</label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                style={styles.input}
              />
            </div>

            {/* Current Medication */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Current Medication</label>
              <input
                type="text"
                value={currentMedications}
                onChange={(e) => setCurrentMedications(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          {/* Emergency Contact */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Emergency Contact</label>
            <input
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              style={styles.input}
            />
          </div>

          {/* Photo Upload */}
          <div style={styles.photoUploadRow}>
            <div style={styles.photoPreviewBox}>
              {photoPreview ? (
                <img src={photoPreview} alt="Preview" style={styles.photoImg} />
              ) : (
                <span style={{ fontSize: 12, color: "#78909C" }}>No Photo</span>
              )}
            </div>
            <label style={styles.uploadBtn}>
              <FiUploadCloud style={{ marginRight: 6 }} />
              {uploadingPhoto ? "Uploading..." : "Change Photo"}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: "none" }} />
            </label>
          </div>

          {/* Submit Action */}
          <div style={styles.actionRow}>
            <button type="button" style={styles.cancelBtn} onClick={() => navigate("/patients")}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              <FiCheckCircle style={{ marginRight: 6 }} />
              {loading ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "32px",
    backgroundColor: "#F4F8FC",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: "16px",
    padding: "32px",
    maxWidth: "800px",
    margin: "0 auto",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  },
  header: {
    marginBottom: "24px",
    borderBottom: "1px solid #ECEFF1",
    paddingBottom: "16px",
  },
  backBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
    marginBottom: "8px",
    display: "inline-flex",
    alignItems: "center",
  },
  title: {
    fontSize: "22px",
    fontWeight: "800",
    color: "#0D47A1",
    margin: 0,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "12.5px",
    fontWeight: "700",
    color: "#455A64",
  },
  input: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    outline: "none",
  },
  readOnlyInput: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    backgroundColor: "#ECEFF1",
    fontWeight: "700",
    color: "#D32F2F",
  },
  select: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    outline: "none",
    backgroundColor: "#FFFFFF",
  },
  textarea: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "13px",
    outline: "none",
    resize: "none",
  },
  photoUploadRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    marginTop: "8px",
  },
  photoPreviewBox: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "#ECEFF1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    border: "2px solid #1976D2",
  },
  photoImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  uploadBtn: {
    padding: "8px 14px",
    borderRadius: "8px",
    backgroundColor: "#E3F2FD",
    color: "#1976D2",
    fontWeight: "700",
    fontSize: "12.5px",
    cursor: "pointer",
    border: "1px solid #BBDEFB",
    display: "inline-flex",
    alignItems: "center",
  },
  actionRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "20px",
    paddingTop: "16px",
    borderTop: "1px solid #ECEFF1",
  },
  cancelBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#546E7A",
    fontWeight: "700",
    fontSize: "13px",
    cursor: "pointer",
  },
  submitBtn: {
    padding: "10px 24px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: "13px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default EditPatientScreen;
