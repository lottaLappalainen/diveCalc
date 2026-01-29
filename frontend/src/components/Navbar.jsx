// src/components/Navbar.jsx
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSelector from "./LanguageSelector";
import "../styles/index.css";

// Icons
import {
  Home,
  Settings,
  Trophy,
  Users,
  Gavel,
  Calendar,
  Layout,
  FileInput,
  CheckSquare,
  Printer,
  Users as UsersIcon,
} from "lucide-react";

export default function Navbar() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  // navigation items
  const navItems = [
    { to: "/competition", label: t("navbar.competition"), icon: Settings },
    { to: "/events", label: t("navbar.events"), icon: Trophy },
    { to: "/event-groups", label: t("navbar.eventGroups"), icon: Layout },
    { to: "/participants", label: t("navbar.participants"), icon: Users },
    { to: "/judges", label: t("navbar.judges"), icon: Gavel },
    { to: "/teams", label: t("navbar.teams"), icon: UsersIcon },
    { to: "/schedule", label: t("navbar.schedule"), icon: Calendar },
    { to: "/print", label: t("navbar.print"), icon: Printer },
    // { to: "/scoring", label: t("navbar.scoring", "Scoring"), icon: FileInput },
    { to: "/results-input", label: t("navbar.results"), icon: FileInput },
    {
      to: "/leaderboard-control",
      label: t("navbar.publicDisplay"),
      icon: Layout,
    },
    { to: "/rulesets", label: t("navbar.rules"), icon: Layout },
  ];

  return (
    <aside className="min-h-screen w-80 bg-white shadow-xl flex flex-col border-r border-gray-200">
      {/* Header: Logo + Language Selector */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
        {/* Logo -> back to landing page */}
        <div
          className="
          flex items-end gap-2 cursor-pointer transition-transform duration-300 hover:scale-[1.04] hover:-translate-y-[2px]"
          onClick={() => navigate("/")}
        >
          <img src="/logo.png" alt="DiveEvent Logo" className="w-12" />
          <div className="flex flex-col leading-tight">
            <span className="text-xl font-semibold text-gray-900">
              DiveEvent
            </span>
            <span className="text-blue-500 text-xs font-medium">PRO</span>
          </div>
        </div>

        {/* Language Selector */}
        <div className="absolute top-8 right-8 z-10">
          <LanguageSelector />
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-6 py-6 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;

            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`
                    flex items-center gap-4 px-4 py-3.5 rounded-xl text-base font-medium transition
                    ${
                      active
                        ? "bg-blue-50 text-blue-700 shadow-sm border border-blue-200"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }
                  `}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      active ? "text-blue-600" : "text-gray-500"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/*  Back to Landing Page */}
      <div className="border-t border-gray-200 p-6">
        <Link
          to="/"
          className="flex items-center gap-4 px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-xl transition"
        >
          <Home className="w-5 h-5" />
          <span className="font-medium">
            {t("common.back") || "Back to menu"}
          </span>
        </Link>
      </div>
    </aside>
  );
}
