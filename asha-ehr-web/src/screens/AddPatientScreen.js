import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";
import { useNavigate } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle, FiUploadCloud } from "react-icons/fi";
import Toast from "../components/ui/Toast";
import { handleFormSave } from "../utils/offlineEngine";
import { getAssignedVillages } from "../utils/villageUtils";


function AddPatientScreen() {
  const navigate = useNavigate();

  // Simple Fields State
  const [patientId] = useState(`PAT-${Math.floor(1000 + Math.random() * 9000)}`);
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [pregnancyStatus, setPregnancyStatus] = useState("Not Pregnant");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [phone, setPhone] = useState("");
  const [village, setVillage] = useState(() => {
    const assigned = getAssignedVillages();
    return assigned[0] || "";
  });
  const [address, setAddress] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [allergies, setAllergies] = useState("");
  const [currentMedications, setCurrentMedications] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [sugar, setSugar] = useState("");
  const [hb, setHb] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);
  const [status, setStatus] = useState("Active");

  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });
  const [errors, setErrors] = useState({});

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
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
        setToast({ message: "Photo uploaded successfully!", type: "success" });
      }
    } catch (err) {
      console.error(err);
      setToast({ message: "Photo upload failed.", type: "warning" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!fullName.trim()) errs.fullName = "Full Name is required";
    if (!age || Number(age) < 0 || Number(age) > 120) errs.age = "Valid Age is required";
    if (!village.trim()) errs.village = "Village is required";
    if (!phone.trim() || !/^\d{10}$/.test(phone.trim())) errs.phone = "Valid 10-digit phone number required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const payload = {
      patientId,
      fullName: fullName.trim(),
      age: Number(age),
      gender,
      pregnancyStatus: gender === "Female" ? pregnancyStatus : "Not Pregnant",
      isPregnant: gender === "Female" && pregnancyStatus === "Pregnant",
      bloodGroup,
      phone: phone.trim(),
      village: village.trim(),
      address: address.trim(),
      medicalHistory: medicalHistory.trim() || "None",
      allergies: allergies.trim() || "None",
      currentMedications: currentMedications.trim() || "None",
      emergencyContact: emergencyContact.trim(),
      ...(height ? { height: Number(height) } : {}),
      ...(weight ? { weight: Number(weight) } : {}),
      ...(systolic ? { systolic: Number(systolic) } : {}),
      ...(diastolic ? { diastolic: Number(diastolic) } : {}),
      ...(sugar ? { sugar: Number(sugar) } : {}),
      ...(hb ? { hb: Number(hb) } : {}),
      photoUrl,
      status,
      createdAt: new Date().toISOString(),
    };

    try {
      const authConfig = getAuthHeaders();
      const result = await handleFormSave({
        category: "patients",
        onlineEndpoint: `${API_BASE_URL}/patients`,
        payload,
        title: "Patient Registration",
        patientName: fullName.trim(),
        authHeaders: authConfig,
      });

      if (result.isOffline) {
        setToast({
          message: "No internet connection. Record saved locally in IndexedDB. Please synchronize when internet becomes available.",
          type: "warning",
        });
      } else {
        setToast({ message: "Record saved successfully.", type: "success" });
      }

      setTimeout(() => navigate("/patients"), 1500);
    } catch (err) {
      console.error(err);

      // If the user is offline, don't show an error.
      if (!navigator.onLine) {
        setToast({
          message:
            "📡 No internet connection. Patient saved locally. Please click 'Sync Now' when internet is available.",
          type: "warning",
        });

        // Optional: Go to Patients page after a short delay
        setTimeout(() => navigate("/patients"), 1500);
        return;
      }

      // Actual server error
      const detail =
        err.response?.data?.detail || "Failed to save patient record.";

      setToast({
        message: detail,
        type: "error",
      });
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
              <h2 style={styles.title}>Register Patient</h2>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.grid2} className="form-grid-2">
                {/* Patient ID (Auto) */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Patient ID (Auto Generated)</label>
                  <input type="text" value={patientId} readOnly style={styles.readOnlyInput} />
                </div>

                {/* Full Name */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Full Name *</label>
                  <input
                    type="text"
                    placeholder="Enter patient full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={{ ...styles.input, ...(errors.fullName ? styles.inputErr : {}) }}
                    required
                  />
                  {errors.fullName && <span style={styles.errText}>{errors.fullName}</span>}
                </div>

                {/* Age */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Age *</label>
                  <input
                    type="number"
                    placeholder="Enter age in years"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    style={{ ...styles.input, ...(errors.age ? styles.inputErr : {}) }}
                    required
                  />
                  {errors.age && <span style={styles.errText}>{errors.age}</span>}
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

                {/* Phone Number */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Phone Number *</label>
                  <input
                    type="text"
                    placeholder="10-digit phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ ...styles.input, ...(errors.phone ? styles.inputErr : {}) }}
                    required
                  />
                  {errors.phone && <span style={styles.errText}>{errors.phone}</span>}
                </div>

                {/* Village */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Village *</label>
                  {(() => {
                    const role = localStorage.getItem("role") || "worker";
                    const assigned = getAssignedVillages();
                    if (role === "admin") {
                      return (
                        <input
                          type="text"
                          placeholder="Enter village name"
                          value={village}
                          onChange={(e) => setVillage(e.target.value)}
                          style={{ ...styles.input, ...(errors.village ? styles.inputErr : {}) }}
                          required
                        />
                      );
                    } else if (assigned.length === 1) {
                      return (
                        <input
                          type="text"
                          value={village || assigned[0]}
                          readOnly
                          style={{
                            ...styles.input,
                            backgroundColor: "#ECEFF1",
                            color: "#37474F",
                            cursor: "not-allowed",
                            fontWeight: "700",
                          }}
                          required
                        />
                      );
                    } else {
                      return (
                        <select
                          value={village}
                          onChange={(e) => setVillage(e.target.value)}
                          style={{ ...styles.select, ...(errors.village ? styles.inputErr : {}), cursor: "pointer" }}
                          required
                        >
                          <option value="">-- Select Village --</option>
                          {assigned.map((vName) => (
                            <option key={vName} value={vName}>
                              {vName}
                            </option>
                          ))}
                        </select>
                      );
                    }
                  })()}
                  {errors.village && <span style={styles.errText}>{errors.village}</span>}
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

              {/* Full Address */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Address</label>
                <textarea
                  rows={2}
                  placeholder="Enter residential address"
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
                  placeholder="Any past illnesses or conditions..."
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
                    placeholder="Known allergies..."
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
                    placeholder="Current medications..."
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
                  placeholder="Emergency Contact Name & Phone"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  style={styles.input}
                />
              </div>

              {/* Optional Baseline Clinical Measurements */}
              <div style={{ marginTop: 12, marginBottom: 8, fontWeight: 700, fontSize: 14, color: "#0D47A1" }}>
                Optional Baseline Vitals & Clinical Measurements
              </div>
              <div style={styles.grid2} className="form-grid-2">
                <div style={styles.formGroup}>
                  <label style={styles.label}>Height (cm)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="e.g. 165"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Weight (kg)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="e.g. 60"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Systolic BP (mmHg)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 120"
                    value={systolic}
                    onChange={(e) => setSystolic(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Diastolic BP (mmHg)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 80"
                    value={diastolic}
                    onChange={(e) => setDiastolic(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Fasting Blood Sugar (mg/dL)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="e.g. 95"
                    value={sugar}
                    onChange={(e) => setSugar(e.target.value)}
                    style={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Hemoglobin (g/dL)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="e.g. 12.0"
                    value={hb}
                    onChange={(e) => setHb(e.target.value)}
                    style={styles.input}
                  />
                </div>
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
                  {uploadingPhoto ? "Uploading..." : "Upload Photo"}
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
                  {loading ? "Saving Patient..." : "Add Patient"}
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
      color: "#1976D2",
    },
    inputErr: {
      borderColor: "#D32F2F",
      backgroundColor: "#FFEBEE",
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
    errText: {
      fontSize: "11px",
      color: "#D32F2F",
      fontWeight: "700",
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

  export default AddPatientScreen;
