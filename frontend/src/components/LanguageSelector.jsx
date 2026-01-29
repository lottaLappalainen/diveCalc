// src/components/LanguageSelector.jsx
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

const languages = [
  { code: "en", label: "English", flag: "https://flagcdn.com/28x21/us.png" },
  { code: "fi", label: "Suomi",   flag: "https://flagcdn.com/28x21/fi.png" },
];

export default function LanguageSelector() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  const current = languages.find(l => l.code === i18n.resolvedLanguage) ?? languages[0];

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem("lang", code);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      {/* MAIN BUTTON*/}
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center rounded-full bg-white shadow-sm hover:shadow-md hover:bg-blue-100 border border-gray-200 transition-all px-4 py-4 min-w-[140px] gap-4 cursor-pointer"
        style={{ paddingLeft: "16px", paddingTop: "8px", paddingBottom: "8px", paddingRight: "16px" }}  // LEFT SPACE
      >
        {/* Flag container*/}
        <div className="mr-3 flex-shrink-0">
          <img
            src={current.flag}
            alt={current.label}
            className="w-6 h-6 rounded-full object-cover border border-gray-300"
          />
        </div>

        <span className="text-sm font-medium text-gray-900 flex-1 text-left">
          {current.label}
        </span>

        <svg className={`w-4 h-4 text-gray-600 ml-2 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
          <path d="M5.23 7.21a.75.75 0 011.06-.02L10 10.67l3.71-3.48a.75.75 0 011.04 1.08l-4.25 4a.75.75 0 01-1.06 0l-4.25-4a.75.75 0 01-.02-1.06z" />
        </svg>
      </button>

      {/* DROPDOWN */}
      {open && (
        <ul className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden flex flex-col gap:4">
          {languages.map(lang => (
            <li
              key={lang.code}
              onClick={() => changeLang(lang.code)} style={{ paddingLeft: "16px", paddingTop: "8px", paddingBottom: "8px", paddingRight: "16px" }}
              className="flex items-center hover:bg-blue-100 cursor-pointer transition-colors"
            >
              <div className="mr-3 flex-shrink-0">
                <img
                  src={lang.flag}
                  alt={lang.label}
                  className="w-6 h-6 rounded-full object-cover border border-gray-300"
                />
              </div>
              <span style={{ paddingLeft: "16px", paddingTop: "8px", paddingBottom: "8px", paddingRight: "16px" }} className="text-sm font-medium text-gray-900">{lang.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}