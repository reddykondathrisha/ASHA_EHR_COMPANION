/**
 * Date Utility Functions for ASHA EHR Companion
 * Ensures consistent, timezone-safe local calendar date parsing & classification.
 */

/**
 * Safely returns today's date in local YYYY-MM-DD string format
 * without timezone shift issues.
 */
export const getTodayLocalDateStr = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Normalizes any date string or Date object to YYYY-MM-DD format safely.
 */
export const normalizeDateStr = (dateInput) => {
  if (!dateInput) return "";
  if (typeof dateInput === "string") {
    const trimmed = dateInput.trim();
    if (trimmed.length >= 10 && trimmed.charAt(4) === "-" && trimmed.charAt(7) === "-") {
      return trimmed.substring(0, 10);
    }
  }
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "";
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  } catch (e) {
    return "";
  }
};

/**
 * Formats YYYY-MM-DD or date string safely as YYYY-MM-DD.
 */
export const formatDateDisplay = (dateInput) => {
  const n = normalizeDateStr(dateInput);
  return n || "N/A";
};

/**
 * Classifies a Home Visit record into follow-up status:
 * - "Completed" if status is Completed
 * - "Overdue" if nextFollowUpDate < today
 * - "Due Today" if nextFollowUpDate === today
 * - "Upcoming" if nextFollowUpDate > today
 * - "Not Scheduled" if no nextFollowUpDate
 */
export const classifyFollowUpStatus = (nextFollowUpDate, status) => {
  if (status === "Completed") return "Completed";
  const nfd = normalizeDateStr(nextFollowUpDate);
  if (!nfd) return "Not Scheduled";

  const today = getTodayLocalDateStr();

  if (nfd < today) return "Overdue";
  if (nfd === today) return "Due Today";
  if (nfd > today) return "Upcoming";
  return "Scheduled";
};

/**
 * Returns true if visitDate matches today's local date.
 */
export const isVisitToday = (visitDate) => {
  const vd = normalizeDateStr(visitDate);
  if (!vd) return false;
  return vd === getTodayLocalDateStr();
};
