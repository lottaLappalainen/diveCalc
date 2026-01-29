import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { toDateInput } from "../utils/date";
import { useDispatch, useSelector } from "react-redux";
import { loadAvailableRulesets } from "../actions/thunk/rulesAsyncActions";
import { useState } from "react";

export default function CompetitionForm({
  values = {},
  onChange,
  readOnly = false,
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const availableRules = useSelector(
    (state) => state.rules?.availableRules || []
  );

  useEffect(() => {
    dispatch(loadAvailableRulesets());
  }, [dispatch]);

  const handleChange = (e) => {
    if (typeof onChange === "function") onChange(e);
  };
  
  const [activeTab, setActiveTab] = useState("general");

  const v = {
    name: "",
    place: "",
    manager: "",
    startDate: toDateInput(values.startDate),
    endDate: toDateInput(values.endDate),
    webId: "",
    liveResultsUrl: "",
    competitionBrowserUrl: "",
    file: "",
    ruleset: "", // PURE STRING
    ...values,
  };

  return (
    <form>     
      <h1 className="text-xl font-semibold text-gray-500 mb-4">
        {t("competition.setup")}
      </h1>
      {/* Added wrapper */}
      <div className="max-w-3xl w-full">   
        <div className="flex items-center border-b border-gray-300 mb-6 gap-6">
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`px-6 py-2.5 font-semibold rounded-t-xl transition
              ${activeTab === "general"
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-700 hover:text-blue-600"
              }`}
          >
            {t("competition.general")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("web")}
            className={`px-6 py-2.5 font-semibold rounded-t-xl transition
              ${activeTab === "web"
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-700 hover:text-blue-600"
              }`}
          >
            {t("competition.web")}
          </button>
        </div>

        {activeTab === "general" && (
          <div className="px-12 py-4 bg-white rounded-xl shadow-md mb-6">
              <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                  {t("competition.name")}
                </label>
                <input
                  type="text"
                  name="name"
                  value={v.name}
                  onChange={handleChange}
                  required
                  readOnly={readOnly}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
              </div>

              <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                  {t("competition.place")}
                </label>
                <input
                    type="text"
                    name="place"
                    value={v.place}
                    onChange={handleChange}
                    required
                    readOnly={readOnly}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
              </div>

              <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                  {t("competition.manager")}
                </label>
                  <input
                    type="text"
                    name="manager"
                    value={v.manager}
                    onChange={handleChange}
                    required
                    readOnly={readOnly}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                  />
              </div>

            <div className="mb-4">
              <div className="grid grid-cols-12 gap-6">
                {/* Start Date */}
                <div className="col-span-6">
                  <label className="text-gray-800 font-medium block mb-2">
                    {t("competition.startDate")}
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={v.startDate}
                    onChange={handleChange}
                    required
                    readOnly={readOnly}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 shadow-sm
                              cursor-pointer text-gray-700
                              focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                  />
                </div>

                {/* End Date */}
                <div className="col-span-6">
                  <label className="text-gray-800 font-medium block mb-2">
                    {t("competition.endDate")}
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={v.endDate}
                    onChange={handleChange}
                    required
                    readOnly={readOnly}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 shadow-sm
                              cursor-pointer text-gray-700
                              focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
            <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                  {t("competition.rules")}
                </label>
                <select
                    name="ruleset"
                    value={v.ruleset}
                    onChange={handleChange}
                    disabled={readOnly}
                    required
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm text-gray-700
                      focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                >
                    <option value="">{t("competition.selectRules")}</option>

                    {availableRules.map((item, i) => {
                      const key = typeof item === "string" ? item : item.key;
                      const label = typeof item === "string" ? item : item.name;

                      return (
                        <option key={key || i} value={key}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
            </div>
          </div>
        )}

        <hr />
        
        {activeTab === "web" && (
          <div className="px-12 py-4 bg-white rounded-xl shadow-md mb-6">
              <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                  {t("competition.webId")}
                </label>
                <input
                    type="text"
                    name="webId"
                    value={v.webId}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                      focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
              </div>

              <div className="mb-4">
                <label className="text-gray-800 font-medium col-span-12 mb-1 block">
                  {t("competition.liveResultsUrl")}
                </label>
                  
                  <input
                    type="url"
                    name="liveResultsUrl"
                    value={v.liveResultsUrl}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                      focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                  />
              </div>

              <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                  {t("competition.competitionBrowserUrl")}
                </label>
                <input
                    type="url"
                    name="competitionBrowserUrl"
                    value={v.competitionBrowserUrl}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                      focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
              </div>

              <div className="mb-4">
                <label className="text-gray-800 font-medium mb-1 block">
                  {t("competition.file")}
                </label>
                <input
                    type="text"
                    name="file"
                    value={v.file}
                    onChange={handleChange}
                    readOnly={readOnly}
                    className="w-full px-4 py-2 rounded-xl border border-gray-300 shadow-sm
                      focus:ring-2 focus:ring-blue-400 focus:border-blue-500"
                />
              </div>
          </div>
        )}
      </div>
    </form>
  );
}
