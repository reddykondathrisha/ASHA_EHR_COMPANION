import React, { useState, useEffect, useMemo } from "react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import Input from "../ui/Input";
import {
  FiUser,
  FiMapPin,
  FiShield,
  FiCalendar,
  FiFileText,
  FiCheckCircle,
  FiSearch,
  FiLayers,
} from "react-icons/fi";

const STAGE_VACCINES_MAP = {
  "At Birth": [
    { name: "BCG", dose: "Single Dose at Birth" },
    { name: "OPV 0", dose: "At Birth" },
    { name: "Hepatitis B (Birth Dose)", dose: "At Birth (within 24 hrs)" },
  ],
  "6 Weeks": [
    { name: "Pentavalent 1", dose: "6 Weeks" },
    { name: "OPV 1", dose: "6 Weeks" },
    { name: "IPV 1", dose: "6 Weeks" },
    { name: "Rotavirus 1", dose: "6 Weeks" },
  ],
  "10 Weeks": [
    { name: "Pentavalent 2", dose: "10 Weeks" },
    { name: "OPV 2", dose: "10 Weeks" },
    { name: "Rotavirus 2", dose: "10 Weeks" },
  ],
  "14 Weeks": [
    { name: "Pentavalent 3", dose: "14 Weeks" },
    { name: "OPV 3", dose: "14 Weeks" },
    { name: "IPV 2", dose: "14 Weeks" },
    { name: "Rotavirus 3", dose: "14 Weeks" },
  ],
  "9 Months": [
    { name: "MR 1 (Measles-Rubella)", dose: "9 Months" },
    { name: "JE 1 (Japanese Encephalitis)", dose: "9 Months" },
    { name: "Vitamin A (1st Dose)", dose: "9 Months" },
  ],
  "16-24 Months": [
    { name: "MR 2", dose: "16-24 Months" },
    { name: "JE 2", dose: "16-24 Months" },
    { name: "DPT Booster 1", dose: "16-24 Months" },
    { name: "OPV Booster", dose: "16-24 Months" },
  ],
  "5-6 Years": [
    { name: "DPT Booster 2", dose: "5-6 Years" },
  ],
};

const ALL_VACCINES_FLAT = Object.values(STAGE_VACCINES_MAP).flat();

// Helper to suggest UIP stage based on child age/dob
const suggestStageFromAge = (ageStr, dobStr) => {
  let ageMonths = null;

  if (dobStr) {
    const dob = new Date(dobStr);
    if (!isNaN(dob.getTime())) {
      const diffMs = Date.now() - dob.getTime();
      ageMonths = diffMs / (1000 * 60 * 60 * 24 * 30.4375);
    }
  }

  if (ageMonths === null && ageStr) {
    const num = parseFloat(ageStr);
    if (!isNaN(num)) {
      if (/yr|year/i.test(ageStr)) ageMonths = num * 12;
      else if (/wk|week/i.test(ageStr)) ageMonths = num * 0.23;
      else ageMonths = num;
    }
  }

  if (ageMonths === null) return "At Birth";
  if (ageMonths < 1.4) return "At Birth";
  if (ageMonths >= 1.4 && ageMonths < 2.3) return "6 Weeks";
  if (ageMonths >= 2.3 && ageMonths < 3.3) return "10 Weeks";
  if (ageMonths >= 3.3 && ageMonths < 8.5) return "14 Weeks";
  if (ageMonths >= 8.5 && ageMonths < 15) return "9 Months";
  if (ageMonths >= 15 && ageMonths < 50) return "16-24 Months";
  return "5-6 Years";
};

const VaccinationFormModal = ({
  show,
  onClose,
  onSubmit,
  recordToEdit,
  childrenList = [],
}) => {
  const [childSearchQuery, setChildSearchQuery] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");

  const [formData, setFormData] = useState({
    childName: "",
    patientId: "",
    parentName: "",
    age: "",
    dob: "",
    gender: "Male",
    village: "",
    vaccineStage: "6 Weeks",
    vaccineName: "Pentavalent 1",
    scheduledDate: new Date().toISOString().split("T")[0],
    administeredDate: "",
    healthCenter: "Sakibanda Primary Health Center (PHC)",
    batchNumber: "VAC-2026-88B",
    administeredBy: "ASHA Worker Radhika",
    remarks: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (recordToEdit) {
      setFormData({
        childName: recordToEdit.childName || recordToEdit.patientName || "",
        patientId: recordToEdit.patientId || recordToEdit.childId || "",
        parentName: recordToEdit.parentName || recordToEdit.motherName || "",
        age: recordToEdit.age || "",
        dob: recordToEdit.dob || recordToEdit.dateOfBirth || "",
        gender: recordToEdit.gender || "Male",
        village: recordToEdit.village || "",
        vaccineStage: recordToEdit.vaccineStage || recordToEdit.doseNumber || "6 Weeks",
        vaccineName: recordToEdit.vaccineName || recordToEdit.vaccine || "Pentavalent 1",
        scheduledDate: recordToEdit.scheduledDate || recordToEdit.dueDate || new Date().toISOString().split("T")[0],
        administeredDate: recordToEdit.administeredDate || recordToEdit.vaccinationDate || "",
        healthCenter: recordToEdit.healthCenter || "Sakibanda Primary Health Center (PHC)",
        batchNumber: recordToEdit.batchNumber || "VAC-2026-88B",
        administeredBy: recordToEdit.administeredBy || "ASHA Worker Radhika",
        remarks: recordToEdit.remarks || recordToEdit.notes || "",
      });
      setSelectedChildId(recordToEdit.childId || recordToEdit.patientId || "");
    } else {
      setFormData({
        childName: "",
        patientId: "",
        parentName: "",
        age: "",
        dob: "",
        gender: "Male",
        village: "Sakibanda",
        vaccineStage: "At Birth",
        vaccineName: "BCG",
        scheduledDate: new Date().toISOString().split("T")[0],
        administeredDate: "",
        healthCenter: "Sakibanda Primary Health Center (PHC)",
        batchNumber: "VAC-2026-88B",
        administeredBy: "ASHA Worker Radhika",
        remarks: "",
      });
      setSelectedChildId("");
      setChildSearchQuery("");
    }
  }, [recordToEdit, show]);

  // Filter children based on search query
  const filteredChildren = useMemo(() => {
    if (!childSearchQuery.trim()) return childrenList;
    const q = childSearchQuery.toLowerCase().trim();
    return childrenList.filter((c) => {
      const name = (c.childName || c.patientName || c.name || "").toLowerCase();
      const id = (c.childId || c.patientId || c._id || "").toLowerCase();
      const village = (c.village || "").toLowerCase();
      const mother = (c.motherName || c.parentName || "").toLowerCase();
      return name.includes(q) || id.includes(q) || village.includes(q) || mother.includes(q);
    });
  }, [childrenList, childSearchQuery]);

  // Handle Child Selection & Autofill
  const handleChildSelect = (childId) => {
    setSelectedChildId(childId);
    if (!childId) return;

    const selected = childrenList.find(
      (c) => (c._id || c.id || c.childId || c.patientId) === childId
    );

    if (selected) {
      const childAge = selected.age || selected.childAge || "";
      const childDob = selected.dob || selected.dateOfBirth || "";
      const suggestedStage = suggestStageFromAge(childAge, childDob);
      const availableVaccines = STAGE_VACCINES_MAP[suggestedStage] || ALL_VACCINES_FLAT;
      const defaultVacName = availableVaccines[0]?.name || "Pentavalent 1";

      setFormData((prev) => ({
        ...prev,
        childName: selected.childName || selected.patientName || selected.name || "",
        patientId: selected.childId || selected.patientId || selected._id || "",
        parentName: selected.motherName || selected.parentName || "",
        dob: childDob,
        age: childAge,
        gender: selected.gender || "Male",
        village: selected.village || "",
        vaccineStage: suggestedStage,
        vaccineName: defaultVacName,
      }));
    }
  };

  // Handle Stage Change
  const handleStageChange = (newStage) => {
    const availableVaccines = STAGE_VACCINES_MAP[newStage] || ALL_VACCINES_FLAT;
    const defaultVacName = availableVaccines[0]?.name || "Pentavalent 1";

    setFormData((prev) => ({
      ...prev,
      vaccineStage: newStage,
      vaccineName: defaultVacName,
    }));
  };

  // Available vaccines for current selected stage
  const availableVaccinesList = useMemo(() => {
    return STAGE_VACCINES_MAP[formData.vaccineStage] || ALL_VACCINES_FLAT;
  }, [formData.vaccineStage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.childName.trim() || !formData.vaccineName.trim()) {
      alert("Please fill in Child Name and Vaccine Name.");
      return;
    }

    const payload = {
      ...formData,
      vaccinationId: recordToEdit?.vaccinationId || formData.vaccinationId || undefined,
      childId: formData.patientId || formData.childId || "",
      childName: formData.childName,
      motherName: formData.parentName || formData.motherName || "",
      parentName: formData.parentName || formData.motherName || "",
      village: formData.village,
      dob: formData.dob,
      age: formData.age,
      gender: formData.gender,
      vaccineStage: formData.vaccineStage,
      doseNumber: formData.vaccineStage,
      vaccineName: formData.vaccineName,
      vaccine: formData.vaccineName,
      vaccinationDate: formData.administeredDate || formData.vaccinationDate || "",
      administeredDate: formData.administeredDate || formData.vaccinationDate || "",
      dueDate: formData.scheduledDate || formData.dueDate || new Date().toISOString().split("T")[0],
      scheduledDate: formData.scheduledDate || formData.dueDate || new Date().toISOString().split("T")[0],
      notes: formData.remarks,
      remarks: formData.remarks,
    };

    try {
      setLoading(true);
      await onSubmit(payload);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      show={show}
      onClose={onClose}
      title={recordToEdit ? "Edit Vaccination Entry" : "Record Child Vaccination"}
      maxWidth="700px"
    >
      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Searchable Child Selection Section */}
        {!recordToEdit && (
          <div style={styles.childSelectionBox}>
            <label style={styles.sectionLabel}>
              <FiUser style={{ marginRight: "6px" }} /> Select Child from Registered Registry
            </label>
            <div style={styles.searchRow}>
              <Input
                placeholder="Type name, ID or village to search..."
                value={childSearchQuery}
                onChange={(e) => setChildSearchQuery(e.target.value)}
                icon={<FiSearch />}
                style={{ margin: 0 }}
              />
              <select
                style={styles.select}
                value={selectedChildId}
                onChange={(e) => handleChildSelect(e.target.value)}
              >
                <option value="">
                  {filteredChildren.length > 0
                    ? `-- Choose Child (${filteredChildren.length} registered) --`
                    : "-- No Matching Children Found --"}
                </option>
                {filteredChildren.map((child) => {
                  const cId = child._id || child.id || child.childId || child.patientId;
                  const cName = child.childName || child.patientName || child.name || "Unnamed";
                  const mName = child.motherName || child.parentName || "N/A";
                  const vil = child.village || "N/A";
                  return (
                    <option key={cId} value={cId}>
                      {cName} (ID: {child.childId || child.patientId || "N/A"} | Mother: {mName} | {vil})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        )}

        {/* Child Demographics Inputs */}
        <div style={styles.grid2}>
          <Input
            label="Child Name"
            placeholder="e.g. Aarav Kumar"
            value={formData.childName}
            onChange={(e) => setFormData({ ...formData, childName: e.target.value })}
            icon={<FiUser />}
            required
          />

          <Input
            label="Child / Patient ID"
            placeholder="e.g. CHD-1008"
            value={formData.patientId}
            onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
            icon={<FiShield />}
          />
        </div>

        <div style={styles.grid3}>
          <Input
            label="Mother / Parent Name"
            placeholder="e.g. Sunita Devi"
            value={formData.parentName}
            onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
            icon={<FiUser />}
          />

          <Input
            label="Date of Birth (DOB)"
            type="date"
            value={formData.dob}
            onChange={(e) => {
              const newDob = e.target.value;
              const suggested = suggestStageFromAge(formData.age, newDob);
              setFormData({
                ...formData,
                dob: newDob,
                vaccineStage: suggested,
                vaccineName: STAGE_VACCINES_MAP[suggested]?.[0]?.name || "Pentavalent 1",
              });
            }}
            icon={<FiCalendar />}
          />

          <Input
            label="Child Age"
            placeholder="e.g. 6 Weeks / 12 Months"
            value={formData.age}
            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          />
        </div>

        <div style={styles.grid2}>
          <Input
            label="Village / Sub-Center"
            placeholder="e.g. Sakibanda"
            value={formData.village}
            onChange={(e) => setFormData({ ...formData, village: e.target.value })}
            icon={<FiMapPin />}
            required
          />

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Gender</label>
            <select
              style={styles.select}
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>

        {/* Suggested Vaccination Stage & Stage-Dependent Vaccine List */}
        <div style={styles.uipStageCard}>
          <div style={styles.grid2}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>
                <FiLayers style={{ marginRight: "4px" }} /> Vaccination Stage (Suggested)
              </label>
              <select
                style={styles.select}
                value={formData.vaccineStage}
                onChange={(e) => handleStageChange(e.target.value)}
              >
                <option value="At Birth">At Birth</option>
                <option value="6 Weeks">6 Weeks (1.5 Months)</option>
                <option value="10 Weeks">10 Weeks (2.5 Months)</option>
                <option value="14 Weeks">14 Weeks (3.5 Months)</option>
                <option value="9 Months">9 Months</option>
                <option value="16-24 Months">16-24 Months (1.5-2 Years)</option>
                <option value="5-6 Years">5-6 Years</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Select Vaccine (Stage Filtered)</label>
              <select
                style={styles.select}
                value={formData.vaccineName}
                onChange={(e) => setFormData({ ...formData, vaccineName: e.target.value })}
              >
                {availableVaccinesList.map((vac, idx) => (
                  <option key={idx} value={vac.name}>
                    {vac.name} ({vac.dose})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Schedule & Administration Dates */}
        <div style={styles.grid2}>
          <Input
            label="Scheduled / Due Date"
            type="date"
            value={formData.scheduledDate}
            onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
            icon={<FiCalendar />}
            required
          />

          <Input
            label="Administered Date (If Completed)"
            type="date"
            value={formData.administeredDate}
            onChange={(e) => setFormData({ ...formData, administeredDate: e.target.value })}
            icon={<FiCheckCircle />}
          />
        </div>

        <div style={styles.grid2}>
          <Input
            label="Health Center / PHC"
            placeholder="e.g. Sakibanda PHC"
            value={formData.healthCenter}
            onChange={(e) => setFormData({ ...formData, healthCenter: e.target.value })}
          />

          <Input
            label="Vaccine Batch Number"
            placeholder="e.g. VAC-2026-88B"
            value={formData.batchNumber}
            onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
          />
        </div>

        <div style={styles.grid2}>
          <Input
            label="Administered By (ASHA / ANM)"
            placeholder="e.g. ANM Kavita / ASHA Radhika"
            value={formData.administeredBy}
            onChange={(e) => setFormData({ ...formData, administeredBy: e.target.value })}
          />

          <Input
            label="Remarks / Clinical Notes"
            placeholder="e.g. Mild fever post vaccination, PCM advised"
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            icon={<FiFileText />}
          />
        </div>

        <div style={styles.modalFooter}>
          <Button variant="outline" size="md" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" size="md" loading={loading} type="submit">
            {recordToEdit ? "Update Vaccination Record" : "Save Immunization Record"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

const styles = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  childSelectionBox: {
    backgroundColor: "#F4F8FC",
    borderRadius: "12px",
    padding: "14px",
    border: "1px solid #BBDEFB",
  },
  sectionLabel: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#0D47A1",
    marginBottom: "8px",
    display: "flex",
    alignItems: "center",
  },
  searchRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
  },
  uipStageCard: {
    backgroundColor: "#F1F8E9",
    borderRadius: "12px",
    padding: "14px",
    border: "1px solid #C8E6C9",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "14px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#37474F",
  },
  select: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #CFD8DC",
    backgroundColor: "#FFFFFF",
    fontSize: "14px",
    color: "#37474F",
    outline: "none",
    boxSizing: "border-box",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "16px",
    paddingTop: "14px",
    borderTop: "1px solid #ECEFF1",
  },
};

export default VaccinationFormModal;
