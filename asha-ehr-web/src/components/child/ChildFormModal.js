import React, { useState, useEffect, useMemo } from "react";
import { FiX, FiSave, FiAlertCircle, FiUser, FiActivity } from "react-icons/fi";

export const VACCINATION_MAP = {
  "Birth": ["BCG", "OPV-0", "Hepatitis B Birth Dose"],
  "2 Months": ["Pentavalent-1", "OPV-1", "Rotavirus-1", "fIPV-1", "PCV-1"],
  "4 Months": ["Pentavalent-2", "OPV-2", "Rotavirus-2", "fIPV-2", "PCV-2"],
  "6 Months": ["Pentavalent-3", "OPV-3", "Rotavirus-3", "Vitamin A"],
  "9 Months": ["MR-1", "Vitamin A"],
  "16-24 Months": ["MR-2", "DPT Booster", "OPV Booster"],
  "5 Years": ["DPT Booster"],
};

export const suggestStageFromAge = (ageMonths) => {
  const age = Number(ageMonths);
  if (isNaN(age) || age <= 1) return "Birth";
  if (age === 2) return "2 Months";
  if (age >= 3 && age <= 5) return "4 Months";
  if (age >= 6 && age <= 8) return "6 Months";
  if (age >= 9 && age <= 15) return "9 Months";
  if (age >= 16 && age <= 48) return "16-24 Months";
  return "5 Years";
};

export const inferStageFromVaccineName = (vName, ageMonths) => {
  if (!vName) return suggestStageFromAge(ageMonths);
  for (const [stg, list] of Object.entries(VACCINATION_MAP)) {
    if (list.some((v) => v.toLowerCase() === vName.trim().toLowerCase())) {
      return stg;
    }
  }
  return suggestStageFromAge(ageMonths);
};

const ChildFormModal = ({
  isOpen,
  childToEdit = null,
  existingChildren = [],
  onClose,
  onSave,
}) => {
  const [errors, setErrors] = useState({});
  const [duplicateWarning, setDuplicateWarning] = useState("");

  const [formData, setFormData] = useState({
    childName: "",
    gender: "Male",
    ageMonths: "",
    dob: "",
    motherName: "",
    village: "",
    bloodGroup: "A+",
    birthWeight: "",
    currentWeight: "",
    height: "",
    nutritionStatus: "Normal",
    vaccinationStatus: "Pending",
    vaccinationStage: "Birth",
    nextVaccine: "BCG",
    customVaccine: "",
    nextVaccineDate: "",
    allergies: "",
    medicalHistory: "",
    medications: "",
    doctorNotes: "",
  });

  const authorizedVillages = useMemo(() => {
    try {
      const raw = localStorage.getItem("assignedVillages");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const single = localStorage.getItem("village");
      if (single) return [single];
    } catch (e) {}
    return ["Sakibanda"];
  }, []);

  useEffect(() => {
    if (childToEdit) {
      const savedStage =
        childToEdit.vaccinationStage ||
        inferStageFromVaccineName(childToEdit.nextVaccine, childToEdit.ageMonths);
      const savedVaccine = childToEdit.nextVaccine || (VACCINATION_MAP[savedStage] ? VACCINATION_MAP[savedStage][0] : "BCG");
      const isCustom = savedVaccine && VACCINATION_MAP[savedStage] && !VACCINATION_MAP[savedStage].includes(savedVaccine);

      setFormData({
        childName: childToEdit.childName || "",
        gender: childToEdit.gender || "Male",
        ageMonths: childToEdit.ageMonths !== undefined ? String(childToEdit.ageMonths) : "",
        dob: childToEdit.dob || "",
        motherName: childToEdit.motherName || childToEdit.parentName || "",
        village: childToEdit.village || authorizedVillages[0] || "Sakibanda",
        bloodGroup: childToEdit.bloodGroup || "A+",
        birthWeight: childToEdit.birthWeight !== undefined ? String(childToEdit.birthWeight) : "",
        currentWeight: childToEdit.currentWeight !== undefined ? String(childToEdit.currentWeight) : childToEdit.weight !== undefined ? String(childToEdit.weight) : "",
        height: childToEdit.height !== undefined ? String(childToEdit.height) : "",
        nutritionStatus: childToEdit.nutritionStatus || "Normal",
        vaccinationStatus: childToEdit.vaccinationStatus || "Pending",
        vaccinationStage: savedStage,
        nextVaccine: isCustom ? "Custom" : savedVaccine,
        customVaccine: isCustom ? savedVaccine : "",
        nextVaccineDate: childToEdit.nextVaccineDate || "",
        allergies: childToEdit.allergies || "",
        medicalHistory: childToEdit.medicalHistory || "",
        medications: childToEdit.medications || "",
        doctorNotes: childToEdit.doctorNotes || "",
      });
    } else {
      setFormData({
        childName: "",
        gender: "Male",
        ageMonths: "",
        dob: "",
        motherName: "",
        village: authorizedVillages[0] || "Sakibanda",
        bloodGroup: "A+",
        birthWeight: "3.0",
        currentWeight: "",
        height: "",
        nutritionStatus: "Normal",
        vaccinationStatus: "Pending",
        vaccinationStage: "Birth",
        nextVaccine: "BCG",
        customVaccine: "",
        nextVaccineDate: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
        allergies: "",
        medicalHistory: "",
        medications: "",
        doctorNotes: "",
      });
    }
    setErrors({});
    setDuplicateWarning("");
  }, [childToEdit, isOpen, authorizedVillages]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    const updated = { ...formData, [field]: value };

    // Auto calculate age & suggest vaccination stage from DOB
    if (field === "dob" && value) {
      const dobDate = new Date(value);
      const today = new Date();
      let months = (today.getFullYear() - dobDate.getFullYear()) * 12 + (today.getMonth() - dobDate.getMonth());
      if (months < 0) months = 0;
      updated.ageMonths = String(months);
      const suggested = suggestStageFromAge(months);
      updated.vaccinationStage = suggested;
      const stageVaccines = VACCINATION_MAP[suggested] || [];
      if (!stageVaccines.includes(updated.nextVaccine)) {
        updated.nextVaccine = stageVaccines[0] || "BCG";
      }
    }

    // Auto suggest vaccination stage from ageMonths
    if (field === "ageMonths" && value !== "") {
      const suggested = suggestStageFromAge(value);
      updated.vaccinationStage = suggested;
      const stageVaccines = VACCINATION_MAP[suggested] || [];
      if (!stageVaccines.includes(updated.nextVaccine)) {
        updated.nextVaccine = stageVaccines[0] || "BCG";
      }
    }

    // When vaccinationStage dropdown changes manually
    if (field === "vaccinationStage") {
      const availableVaccines = VACCINATION_MAP[value] || [];
      updated.nextVaccine = availableVaccines[0] || "BCG";
      updated.customVaccine = "";
    }

    // Auto classify nutrition based on weight & age if weight changes
    if (field === "currentWeight" || field === "height") {
      const wt = Number(field === "currentWeight" ? value : updated.currentWeight);
      const age = Number(updated.ageMonths || 12);

      if (wt > 0) {
        let status = "Normal";
        if (age <= 12 && wt < 6.0) status = "Severe";
        else if (age <= 12 && wt < 7.5) status = "Moderate";
        else if (age <= 24 && wt < 8.5) status = "Severe";
        else if (age <= 24 && wt < 10.0) status = "Moderate";
        else if (age <= 60 && wt < 11.0) status = "Severe";
        else if (age <= 60 && wt < 13.0) status = "Moderate";
        updated.nutritionStatus = status;
      }
    }

    setFormData(updated);

    // Duplicate check on typing name + mother + village
    if (field === "childName" || field === "motherName" || field === "village") {
      const nameMatch = updated.childName.trim().toLowerCase();
      const motherMatch = updated.motherName.trim().toLowerCase();
      const villageMatch = updated.village.trim().toLowerCase();

      if (nameMatch && motherMatch) {
        const dup = existingChildren.find(
          (c) =>
            c._id !== childToEdit?._id &&
            c.childName?.trim().toLowerCase() === nameMatch &&
            (c.motherName || c.parentName || "").trim().toLowerCase() === motherMatch &&
            (!villageMatch || (c.village || "").trim().toLowerCase() === villageMatch)
        );
        if (dup) {
          setDuplicateWarning(`Warning: A child record for "${dup.childName}" under mother "${dup.motherName || dup.parentName}" already exists!`);
        } else {
          setDuplicateWarning("");
        }
      } else {
        setDuplicateWarning("");
      }
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.childName.trim()) errs.childName = "Child Name is required";
    if (!formData.motherName.trim()) errs.motherName = "Mother Name is required";
    if (!formData.village.trim()) errs.village = "Village is required";
    if (!formData.ageMonths || Number(formData.ageMonths) < 0)
      errs.ageMonths = "Valid age in months is required";
    if (!formData.currentWeight || Number(formData.currentWeight) <= 0)
      errs.currentWeight = "Valid current weight (kg) is required";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const finalVaccine =
      formData.nextVaccine === "Custom"
        ? (formData.customVaccine || "Custom Vaccine").trim()
        : formData.nextVaccine;

    const payload = {
      ...formData,
      nextVaccine: finalVaccine,
      vaccinationStage: formData.vaccinationStage || "Birth",
      ageMonths: Number(formData.ageMonths),
      birthWeight: Number(formData.birthWeight || 0),
      currentWeight: Number(formData.currentWeight || 0),
      height: Number(formData.height || 0),
      weight: Number(formData.currentWeight || 0),
    };

    if (childToEdit?._id) {
      payload._id = childToEdit._id;
    }

    onSave(payload);
  };

  return (
    <div style={styles.backdrop} className="no-print">
      <div style={styles.modal} className="mobile-full-modal">
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleGroup}>
            <div style={styles.avatar}>{childToEdit ? "✏️" : "👶"}</div>
            <div>
              <h2 style={styles.modalTitle}>
                {childToEdit ? "Edit Child Health Record" : "Add New Child Record"}
              </h2>
              <p style={styles.subtext}>
                ASHA Pediatric Immunization & Nutrition Entry Form
              </p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <FiX />
          </button>
        </div>

        {duplicateWarning && (
          <div style={styles.alertBox}>
            <FiAlertCircle style={{ marginRight: 8, fontSize: 18 }} />
            {duplicateWarning}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formBody}>
            {/* Section 1: Child Basic Info */}
            <div style={styles.sectionHeader}>
              <FiUser style={{ marginRight: 6, color: "#1976D2" }} /> 1. Basic Child & Parent Information
            </div>

            <div style={styles.grid2}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Child Full Name <span style={styles.req}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Aarav Kumar"
                  value={formData.childName}
                  onChange={(e) => handleChange("childName", e.target.value)}
                  style={{
                    ...styles.input,
                    borderColor: errors.childName ? "#D32F2F" : "#CFD8DC",
                  }}
                />
                {errors.childName && <span style={styles.errText}>{errors.childName}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Mother / Parent Name <span style={styles.req}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sunita Devi"
                  value={formData.motherName}
                  onChange={(e) => handleChange("motherName", e.target.value)}
                  style={{
                    ...styles.input,
                    borderColor: errors.motherName ? "#D32F2F" : "#CFD8DC",
                  }}
                />
                {errors.motherName && <span style={styles.errText}>{errors.motherName}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Gender <span style={styles.req}>*</span>
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => handleChange("gender", e.target.value)}
                  style={styles.select}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Village / Sub-center <span style={styles.req}>*</span>
                </label>
                <select
                  value={formData.village}
                  onChange={(e) => handleChange("village", e.target.value)}
                  style={styles.select}
                >
                  {authorizedVillages.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                {errors.village && <span style={styles.errText}>{errors.village}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Age (in Months) <span style={styles.req}>*</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 12"
                  value={formData.ageMonths}
                  onChange={(e) => handleChange("ageMonths", e.target.value)}
                  style={{
                    ...styles.input,
                    borderColor: errors.ageMonths ? "#D32F2F" : "#CFD8DC",
                  }}
                />
                {errors.ageMonths && <span style={styles.errText}>{errors.ageMonths}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Date of Birth (DOB)</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => handleChange("dob", e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Blood Group</label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => handleChange("bloodGroup", e.target.value)}
                  style={styles.select}
                >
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
            </div>

            {/* Section 2: Physical Growth Metrics */}
            <div style={styles.sectionHeader}>
              <FiActivity style={{ marginRight: 6, color: "#1976D2" }} /> 2. Growth Measurements & Nutrition
            </div>

            <div style={styles.grid3}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Birth Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 3.2"
                  value={formData.birthWeight}
                  onChange={(e) => handleChange("birthWeight", e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>
                  Current Weight (kg) <span style={styles.req}>*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 9.5"
                  value={formData.currentWeight}
                  onChange={(e) => handleChange("currentWeight", e.target.value)}
                  style={{
                    ...styles.input,
                    borderColor: errors.currentWeight ? "#D32F2F" : "#CFD8DC",
                  }}
                />
                {errors.currentWeight && <span style={styles.errText}>{errors.currentWeight}</span>}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Height (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 78"
                  value={formData.height}
                  onChange={(e) => handleChange("height", e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Nutrition Classification</label>
                <select
                  value={formData.nutritionStatus}
                  onChange={(e) => handleChange("nutritionStatus", e.target.value)}
                  style={styles.select}
                >
                  <option value="Normal">Normal / Healthy 🟢</option>
                  <option value="Moderate">Moderate Underweight 🟠</option>
                  <option value="Severe">Severe Malnutrition 🔴</option>
                </select>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Vaccination Status</label>
                <select
                  value={formData.vaccinationStatus}
                  onChange={(e) => handleChange("vaccinationStatus", e.target.value)}
                  style={styles.select}
                >
                  <option value="Pending">Pending / In Progress ⏳</option>
                  <option value="Completed">Completed Up-to-Date 🟢</option>
                </select>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Vaccination Stage</label>
                <select
                  value={formData.vaccinationStage || "Birth"}
                  onChange={(e) => handleChange("vaccinationStage", e.target.value)}
                  style={styles.select}
                >
                  <option value="Birth">Birth (0-1 Month)</option>
                  <option value="2 Months">2 Months</option>
                  <option value="4 Months">4 Months</option>
                  <option value="6 Months">6 Months</option>
                  <option value="9 Months">9 Months</option>
                  <option value="16-24 Months">16-24 Months</option>
                  <option value="5 Years">5 Years</option>
                </select>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Vaccine Name</label>
                <select
                  value={formData.nextVaccine}
                  onChange={(e) => handleChange("nextVaccine", e.target.value)}
                  style={styles.select}
                >
                  {(VACCINATION_MAP[formData.vaccinationStage] || VACCINATION_MAP["Birth"]).map((v, i) => (
                    <option key={i} value={v}>
                      {v}
                    </option>
                  ))}
                  <option value="Custom">Custom / Other Vaccine...</option>
                </select>
              </div>

              {formData.nextVaccine === "Custom" && (
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Custom Vaccine Name</label>
                  <input
                    type="text"
                    placeholder="Enter custom vaccine name"
                    value={formData.customVaccine || ""}
                    onChange={(e) => handleChange("customVaccine", e.target.value)}
                    style={styles.input}
                  />
                </div>
              )}

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Next Vaccine Due Date</label>
                <input
                  type="date"
                  value={formData.nextVaccineDate}
                  onChange={(e) => handleChange("nextVaccineDate", e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>

            {/* Section 3: Notes & Allergies */}
            <div style={styles.grid2}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Allergies / Special Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Peanut allergy, lactose intolerant"
                  value={formData.allergies}
                  onChange={(e) => handleChange("allergies", e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Doctor / ASHA Worker Clinical Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Mother advised on feeding practices"
                  value={formData.doctorNotes}
                  onChange={(e) => handleChange("doctorNotes", e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.saveBtn}>
              <FiSave style={{ marginRight: 8, fontSize: 16 }} />
              {childToEdit ? "Update Child Record" : "Save Child Record"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 99999,
  },
  modal: {
    background: "#FFFFFF",
    borderRadius: "16px",
    width: "92%",
    maxWidth: "800px",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #ECEFF1",
  },
  headerTitleGroup: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  avatar: {
    fontSize: "30px",
    background: "#E3F2FD",
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#0D47A1",
    margin: 0,
  },
  subtext: {
    fontSize: "13px",
    color: "#546E7A",
    margin: "2px 0 0 0",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    fontSize: "22px",
    color: "#90A4AE",
    cursor: "pointer",
  },
  alertBox: {
    backgroundColor: "#FFF3E0",
    color: "#E65100",
    padding: "12px 24px",
    fontSize: "13px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    borderBottom: "1px solid #FFE082",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    overflow: "hidden",
  },
  formBody: {
    padding: "20px 24px",
    overflowY: "auto",
    flex: 1,
  },
  sectionHeader: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#0D47A1",
    marginBottom: "14px",
    marginTop: "8px",
    display: "flex",
    alignItems: "center",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
    marginBottom: "18px",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
    marginBottom: "18px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#37474F",
    marginBottom: "6px",
  },
  req: {
    color: "#D32F2F",
  },
  input: {
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    outline: "none",
    backgroundColor: "#FAFAFA",
  },
  select: {
    padding: "9px 12px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    fontSize: "14px",
    backgroundColor: "#FAFAFA",
    outline: "none",
    cursor: "pointer",
  },
  errText: {
    fontSize: "11px",
    color: "#D32F2F",
    marginTop: "3px",
    fontWeight: "600",
  },
  footer: {
    padding: "16px 24px",
    borderTop: "1px solid #ECEFF1",
    backgroundColor: "#FAFAFA",
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
  },
  cancelBtn: {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    color: "#546E7A",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
  },
  saveBtn: {
    padding: "10px 22px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#1976D2",
    color: "#FFFFFF",
    fontSize: "14px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(25, 118, 210, 0.3)",
    display: "inline-flex",
    alignItems: "center",
  },
};

export default ChildFormModal;
