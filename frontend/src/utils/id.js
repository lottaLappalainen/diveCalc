// Centralized ID creation utility
export const makeId = (prefix = "id_") => {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `${prefix}${crypto.randomUUID()}`;
    }
  } catch (e) {}
  return `${prefix}${Date.now().toString(36)}_${Math.floor(Math.random() * 10000).toString(36)}`;
};
