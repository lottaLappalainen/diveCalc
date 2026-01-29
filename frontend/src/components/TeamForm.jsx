import { useState, useEffect  } from "react";
import { useTranslation } from "react-i18next";

export default function TeamForm({ initialData = {}, onChange }) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        teamName: "",
        teamShortName: "",
        country: "",
        comment: "",
        status: true,
        ...initialData,
    });

    useEffect(() => {
        setFormData((prev) => ({ ...prev, ...initialData }));
    }, [initialData]);
    
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        const updated = { ...formData, [name]: type === "checkbox" ? checked : value };
        setFormData(updated);
        onChange?.(updated);
    }

    return (
        <div className="max-w-3xl px-10 py-6 bg-white rounded-xl shadow-md mt-6">
            {/* Team Name */}
            <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                    {t("teams.teamName")}
                </label>
                <input
                    type="text"
                    name="teamName"
                    value={formData.teamName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                    focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
            </div>

            {/* Team Short Name */}
            <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                    {t("teams.shortName")}
                </label>
                <input
                    type="text"
                    name="teamShortName"
                    value={formData.teamShortName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                    focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
            </div>

            {/* Country */}
            <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                    {t("teams.country")}
                </label>
                <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                    focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
            </div>

            {/* Comment */}
           <div className="mb-4">
            <label className="text-gray-800 font-medium mb-1 block">
                {t("teams.comment")}
            </label>
            <textarea
                name="comment"
                value={formData.comment}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                focus:ring-2 focus:ring-blue-400 focus:border-blue-500 resize-none"
            />
           </div>
            
            {/* Status */}
            <div className="mb-4 flex items-center gap-3">
                <input
                    type="checkbox"
                    name="status"
                    checked={formData.status}
                    onChange={handleChange}
                    className="w-5 h-5 cursor-pointer accent-blue-600"
                />
                <label className="text-gray-800 font-medium cursor-pointer">
                    {t("teams.status")}
                </label>
            </div>
        </div>
        );
}