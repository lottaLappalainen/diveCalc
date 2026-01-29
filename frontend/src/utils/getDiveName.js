import divecodes_fi from "@/data/divecodes_fin.json";
import divecodes_en from "@/data/divecodes_en.json";

/**
 * Position suffix → translation map for each language
 */
const positionMap = {
  fi: {
    A: "suorinvartaloin",
    B: "taittaen",
    C: "kerien",
    D: "suoritustapa vapaa",
  },
  en: {
    A: "straight position",
    B: "pike position",
    C: "tuck position",
    D: "free position",
  },
};

/**
 * Returns the localized dive name for a dive code.
 * @param {string|number} code - Dive code (e.g. "101A")
 * @param {"fi"|"en"} lang - Language code ("fi" or "en")
 * @param {Function} [t] - Translation function from react-i18next
 * @returns {string} Localized dive name
 */
export function getDiveName(code, lang = "en", t = (s) => s) {
  if (!code) return "";
  const codeStr = code.toString().trim().toUpperCase();

  const baseCode = codeStr.replace(/[A-D]$/, "");
  const letter = codeStr.match(/[A-D]$/)?.[0] ?? null;

  // Pick correct dataset
  const dataset = lang === "fi" ? divecodes_fi : divecodes_en;
  const baseName = dataset?.[baseCode];

  if (!baseName) return t("scoring.unknownDive", { code: codeStr });

  // Add body position if applicable
  if (letter && positionMap[lang]?.[letter]) {
    return `${baseName} ${positionMap[lang][letter]}`;
  }

  return baseName;
}
