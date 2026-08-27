/**
 * Utility functions for Vaccination Data Normalization, KPI Metrics, and Multi-Filter Matching.
 */

/**
 * Returns normalized status ("Completed", "Due Today", "Overdue", "Upcoming")
 * based on live current date and record attributes.
 */
export const getNormalizedVaccinationStatus = (item, referenceDate = new Date()) => {
  if (!item) return "Upcoming";

  const refObj = new Date(referenceDate);
  refObj.setHours(0, 0, 0, 0);
  const todayStr = refObj.toISOString().split("T")[0];

  const rawStatus = (item.status || item.vaccinationStatus || "").toString().trim();
  const rawAdmin = (item.vaccinationDate || item.administeredDate || item.givenDate || "").toString().trim();
  const rawDue = (item.dueDate || item.scheduledDate || item.nextVaccineDate || "").toString().trim();

  const adminStr = rawAdmin ? rawAdmin.split("T")[0] : "";
  const dueStr = rawDue ? rawDue.split("T")[0] : "";

  // 1. Completed check
  if (
    rawStatus.toLowerCase() === "completed" ||
    rawStatus.toLowerCase() === "given" ||
    rawStatus.toLowerCase() === "administered" ||
    adminStr.length > 0
  ) {
    return "Completed";
  }

  // 2. Date comparison check
  if (dueStr && dueStr !== "N/A" && dueStr !== "Pending") {
    if (dueStr < todayStr) {
      return "Overdue";
    } else if (dueStr === todayStr) {
      return "Due Today";
    } else {
      return "Upcoming";
    }
  }

  // 3. Status string fallback
  const lowerStatus = rawStatus.toLowerCase();
  if (lowerStatus.includes("overdue") || lowerStatus.includes("missed")) return "Overdue";
  if (lowerStatus.includes("due today") || lowerStatus === "due") return "Due Today";
  if (lowerStatus.includes("completed")) return "Completed";

  return "Upcoming";
};

/**
 * Calculates dynamic KPI summary metrics from live backend data.
 */
export const calculateVaccinationMetrics = (vaccinations = [], childrenList = []) => {
  const refObj = new Date();
  refObj.setHours(0, 0, 0, 0);

  let completed = 0;
  let dueToday = 0;
  let upcoming = 0;
  let overdue = 0;

  const childCompletedCounts = {};

  vaccinations.forEach((item) => {
    const status = getNormalizedVaccinationStatus(item, refObj);
    const childKey = (
      item.childName ||
      item.patientName ||
      item.childId ||
      item.patientId ||
      "unknown"
    )
      .toString()
      .toLowerCase()
      .trim();

    if (status === "Completed") {
      completed++;
      if (childKey && childKey !== "unknown") {
        childCompletedCounts[childKey] = (childCompletedCounts[childKey] || 0) + 1;
      }
    } else if (status === "Due Today") {
      dueToday++;
    } else if (status === "Overdue") {
      overdue++;
    } else if (status === "Upcoming") {
      upcoming++;
    }
  });

  const uniqueChildKeys = new Set([
    ...childrenList.map((c) =>
      (c.childName || c.patientName || c.name || c._id || c.childId || "").toString().toLowerCase().trim()
    ),
    ...vaccinations.map((v) =>
      (v.childName || v.patientName || v.childId || v.patientId || "").toString().toLowerCase().trim()
    ),
  ]);
  uniqueChildKeys.delete("");

  const totalChildren = Math.max(childrenList.length, uniqueChildKeys.size);

  // Fully Immunized: Children who completed 3 or more essential doses
  let fullyImmunized = 0;
  Object.values(childCompletedCounts).forEach((count) => {
    if (count >= 3) fullyImmunized++;
  });

  return {
    totalChildren,
    dueToday,
    upcoming,
    completed,
    overdue,
    fullyImmunized,
  };
};

/**
 * Filters vaccination records based on search query and dropdown selections.
 */
export const filterVaccinations = (
  vaccinations = [],
  searchQuery = "",
  statusFilter = "all",
  villageFilter = "all",
  vaccineFilter = "all",
  stageFilter = "all"
) => {
  const query = (searchQuery || "").toString().toLowerCase().trim();

  return vaccinations.filter((item) => {
    if (!item) return false;

    const childName = (item.childName || item.patientName || "").toString().toLowerCase();
    const childId = (item.childId || item.patientId || "").toString().toLowerCase();
    const motherName = (item.motherName || item.parentName || "").toString().toLowerCase();
    const village = (item.village || "").toString().toLowerCase();
    const vaccine = (item.vaccineName || item.vaccine || "").toString().toLowerCase();
    const itemStage = (item.vaccineStage || item.doseNumber || item.dose || "").toString().toLowerCase();
    const vaxId = (item.vaccinationId || item.id || item._id || "").toString().toLowerCase();
    const normStatus = getNormalizedVaccinationStatus(item);

    // 1. Search Query: Matches Child Name, Child ID, Mother Name, Village, Vaccine Name, Vaccine Stage, Vaccination ID, or Status
    const matchesSearch =
      !query ||
      childName.includes(query) ||
      childId.includes(query) ||
      motherName.includes(query) ||
      village.includes(query) ||
      vaccine.includes(query) ||
      itemStage.includes(query) ||
      vaxId.includes(query) ||
      normStatus.toLowerCase().includes(query);

    // 2. Status Filter
    const sFilter = (statusFilter || "").toString().toLowerCase().trim();
    const isAllStatus = !sFilter || sFilter === "all" || sFilter === "all statuses";
    let matchesStatus = isAllStatus;
    if (!isAllStatus) {
      if (sFilter === "completed" && normStatus === "Completed") matchesStatus = true;
      else if (sFilter === "due today" && normStatus === "Due Today") matchesStatus = true;
      else if (sFilter === "upcoming" && normStatus === "Upcoming") matchesStatus = true;
      else if (
        (sFilter === "overdue" || sFilter.includes("overdue") || sFilter.includes("missed")) &&
        normStatus === "Overdue"
      ) {
        matchesStatus = true;
      } else if (normStatus.toLowerCase() === sFilter || normStatus.toLowerCase().includes(sFilter)) {
        matchesStatus = true;
      }
    }

    // 3. Village Filter
    const vFilter = (villageFilter || "").toString().toLowerCase().trim();
    const isAllVillage = !vFilter || vFilter === "all" || vFilter === "all villages";
    const matchesVillage = isAllVillage || village === vFilter || village.includes(vFilter);

    // 4. Vaccine Filter
    const vacFilter = (vaccineFilter || "").toString().toLowerCase().trim();
    const isAllVaccine = !vacFilter || vacFilter === "all" || vacFilter === "all vaccines";
    const matchesVaccine = isAllVaccine || vaccine === vacFilter || vaccine.includes(vacFilter);

    // 5. Vaccine Stage Filter
    const stFilter = (stageFilter || "").toString().toLowerCase().trim();
    const isAllStage = !stFilter || stFilter === "all" || stFilter === "all vaccine stages";
    const matchesStage = isAllStage || itemStage === stFilter || itemStage.includes(stFilter);

    return matchesSearch && matchesStatus && matchesVillage && matchesVaccine && matchesStage;
  });
};
