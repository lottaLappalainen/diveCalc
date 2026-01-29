// src/pages/Home.jsx
import { useNavigate } from "react-router-dom";
import WaveBackground from "../components/layout/WaveBackground";
import { useTranslation } from "react-i18next";
import { Plus, Settings } from "lucide-react";
import LanguageSelector from "../components/LanguageSelector";
import "../styles/index.css";

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="home-reset">
      <div className="relative min-h-screen overflow-hidden">
        {/* Language Selector */}
        <header className="absolute top-8 right-8 z-10">
          <LanguageSelector />
        </header>

        {/* Main Content */}
        <div className="grid place-items-center min-h-[calc(100vh-250px)]">
          <main className="flex flex-col items-center text-center px-6 gap-8">
            <img src="/logo.png" className="w-32 mb-6" alt="Logo" />

            {/* Title */}
            <h1 className="flex items-end gap-2 text-center">
              <span className="text-5xl font-semibold text-[#1F2937] tracking-tight">
                DiveEvent
              </span>
              <span className="text-[#0195FF] font-regular text-xl mb-[6px]">
                PRO
              </span>
            </h1>

            <div className="flex gap-6 mb-16">
              <button
                onClick={() => navigate("/competition")}
                style={{
                  width: "260px",
                  display: "inline-flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
                className="flex items-center gap-2 bg-[#0195FF] hover:bg-[#1A3C7F] text-white font-medium text-sm !px-4 !py-2 rounded-full shadow-sm hover:shadow-md transition cursor-pointer"
              >
                <Plus className="w-4 h-8" />
                {t("home.createCompetition")}
              </button>

              <button
                onClick={() => navigate("/rulesets")}
                style={{
                  width: "260px",
                  display: "inline-flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
                className="flex items-center gap-2 bg-white hover:bg-[#BFDBFE] text-black font-medium text-sm !px-4 !py-2 rounded-full shadow-sm hover:shadow-md transition cursor-pointer border border-gray-300"
              >
                <Settings className="w-5 h-5 text-[#374151]" />
                {t("home.manageRules")}
              </button>
            </div>
          </main>
        </div>

        <div className="absolute bottom-0 left-0 right-0 w-full h-64 z-0">
          <WaveBackground />
        </div>
      </div>
    </div>
  );
}
