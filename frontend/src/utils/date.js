/**
 * Converts an ISO date or Date object into a datetime-local string
 * compatible with <input type="datetime-local"> and <input type="date">.
 */

// --- <input type="datetime-local"> helpers (YYYY-MM-DDTHH:mm) ---
export const toDateTimeLocal = (v) => {
    if (!v) return "";
    const d = new Date(v);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatDate = (dateStr, language) => {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  if (language === "fi") return `${day}.${month}.${year}`;
  return `${month}/${day}/${year}`;
}

/**
 * Formats a UTC ISO timestamp (e.g., "2025-11-20T08:00:00.000Z")
 * into a local human-readable string in the user's timezone.
 */
export const formatTime = (v) => {
    if (!v) return "";
    const d = new Date(v);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}, ${pad(
    d.getHours())}:${pad(d.getMinutes())}`;
};

/**
 * Converts a datetime-local string (YYYY-MM-DDTHH:mm) into ISO 8601 (UTC) format.
 */
export const fromDateTimeLocal = (v) => {
    if (!v) return null;
    return new Date(v).toISOString();
};

// --- <input type="date"> helpers (YYYY-MM-DD) ---
export const toDateInput = (v) => {
    if (!v) return "";
    // Accept Date | ISO string | 'YYYY-MM-DD'
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v; // already date-only
    const d = new Date(v);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const fromDateInput = (v) => {
    // Keep as 'YYYY-MM-DD'
    return v || null;
};

/**
 * Safely split a date (ISO string or Date) to year & month (1–12), using UTC to avoid TZ drift.
 */
export const toYearMonthUTC = (v) => {
    if (!v) return { birthYear: "", birthMonth: "" };
    const d = new Date(v);
    return {
        birthYear: String(d.getUTCFullYear()),
        birthMonth: String(d.getUTCMonth() + 1), // 1..12
    };
};

/**
 * Join year & month (strings or numbers) into 'YYYY-MM-01' (date-only).
 */
export const yearMonthToDateOnly = (year, month) => {
    if (!year || !month) return null;
    const y = String(year).padStart(4, "0");
    const m = String(month).padStart(2, "0");
    return `${y}-${m}-01`;
};