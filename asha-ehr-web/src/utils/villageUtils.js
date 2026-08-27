/**
 * Utility functions for ASHA Worker Village Assignment & Scoping
 */

/**
 * Returns array of assigned villages for the currently logged in user.
 * Reads from localStorage assignedVillages, falling back to single village string.
 * Defaults to ["Sakibanda"] if unassigned.
 */
export const cleanVillageName = (v) => {
  if (!v) return "Sakibanda";
  if (Array.isArray(v)) return cleanVillageName(v[0]);
  let s = String(v).trim();
  while ((s.startsWith("[") && s.endsWith("]")) || (s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    s = s.slice(1, -1).trim();
  }
  return s || "Sakibanda";
};

export const getAssignedVillages = () => {
  try {
    const raw = localStorage.getItem("assignedVillages");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((v) => cleanVillageName(v)).filter(Boolean);
      }
    }
  } catch (e) {
    console.error("Error reading assignedVillages from localStorage:", e);
  }

  const single = cleanVillageName(localStorage.getItem("village"));
  if (single) {
    return [single];
  }

  return ["Sakibanda"];
};

/**
 * Checks if current logged in user has multiple assigned villages.
 */
export const isMultiVillageWorker = () => {
  const villages = getAssignedVillages();
  return villages.length > 1;
};

/**
 * List of default available villages across PHC sub-centers for Admin selection.
 */
export const ALL_SYSTEM_VILLAGES = [
  "Sakibanda",
  "Kurnool",
  "Harinath Reddy",
  "Kalyandurg",
  "Rayadurg",
  "Rampur",
  "Dharmavaram",
  "Hindupur",
  "Kothapalli",
  "Ramapuram",
  "Gannavaram",
  "Ananthapur",
];
