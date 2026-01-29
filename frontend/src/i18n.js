import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en/translations.json";
import fi from "./locales/fi/translations.json";

// --- Load saved language from localStorage or default to English ---
const savedLang = localStorage.getItem("language") || "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fi: { translation: fi },
  },
  lng: savedLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export const setLanguage = (lang) => {
  i18n.changeLanguage(lang);
  localStorage.setItem("language", lang);
};

export default i18n;
