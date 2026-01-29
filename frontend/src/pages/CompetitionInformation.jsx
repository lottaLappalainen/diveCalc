import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import CompetitionForm from "../components/CompetitionForm";
import {
  createCompetitionAsync,
  updateCompetitionAsync,
  deleteCompetitionAsync,
  listCompetitionsAsync,
  selectCompetitionAsync,
} from "../actions/thunk/competitionAsyncActions";
import { setNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";
import { toDateInput, fromDateInput } from "../utils/date";
import { setRules, setRulesData } from "../actions/rulesActions";
import { loadRulesData } from "../actions/thunk/rulesAsyncActions";

import PrimaryButton from "../components/ui/PrimaryButton";
import DangerButton from "../components/ui/DangerButton";

export default function CompetitionInformation() {
  const dispatch = useDispatch();
  const { t } = useTranslation();

  const currentCompetition = useSelector(
    (state) => state.competition?.currentCompetition || null
  );

  const competitions = useSelector((state) => state.competition?.list || []);

  const emptyTemplate = {
    name: "",
    place: "",
    manager: "",
    startDate: "",
    endDate: "",
    webId: "",
    liveResultsUrl: "",
    competitionBrowserUrl: "",
    file: "",
    ruleset: "",
  };

  const [formData, setFormData] = useState(emptyTemplate);

  // Load competitions list on mount
  useEffect(() => {
    dispatch(listCompetitionsAsync());
  }, [dispatch]);

  // Auto-select saved competition
  useEffect(() => {
    const savedId = localStorage.getItem("selectedCompetitionId");
    if (savedId && !currentCompetition) {
      dispatch(selectCompetitionAsync(savedId));
    }
  }, [dispatch]);

  const orig = useMemo(
    () =>
      currentCompetition
        ? { ...currentCompetition }
        : null,
    [currentCompetition]
  );

  // Sync form when selecting a competition
  useEffect(() => {
    if (currentCompetition) {
      setFormData({
        name: currentCompetition.name || "",
        place: currentCompetition.place || currentCompetition.location || "",
        manager: currentCompetition.manager || "",
        startDate: toDateInput(currentCompetition.startDate),
        endDate: toDateInput(currentCompetition.endDate),
        webId: currentCompetition.webId || "",
        liveResultsUrl: currentCompetition.liveResultsUrl || "",
        competitionBrowserUrl: currentCompetition.competitionBrowserUrl || "",
        file: currentCompetition.file || "",
        ruleset: currentCompetition.ruleset || currentCompetition.rules || "",
      });
    } else {
      setFormData(emptyTemplate);
    }
  }, [currentCompetition]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isModified = () => {
    if (!orig) return false;
    const keys = Object.keys(emptyTemplate);
    return keys.some((k) => {
      const oldVal =
        k === "startDate" || k === "endDate"
          ? toDateInput(orig[k])
          : orig[k] || "";
      const newVal = formData[k] || "";
      return oldVal !== newVal;
    });
  };

  const handleCreate = () => {
    const payload = {
      ...formData,
      startDate: fromDateInput(formData.startDate),
      endDate: fromDateInput(formData.endDate),
      events: [],
      createdAt: new Date().toISOString(),
    };

    dispatch(createCompetitionAsync(payload));
  };

  const handleModify = () => {
    if (!currentCompetition) return;

    const updates = {};

    Object.keys(emptyTemplate).forEach((k) => {
      const oldVal =
        k === "startDate" || k === "endDate"
          ? toDateInput(currentCompetition[k])
          : currentCompetition[k] || "";
      const newVal = formData[k] || "";

      if (oldVal !== newVal) {
        updates[k] = formData[k];
      }
    });

    updates.startDate = fromDateInput(
      updates.startDate ?? formData.startDate
    );
    updates.endDate = fromDateInput(
      updates.endDate ?? formData.endDate
    );

    updates.location =
      updates.place ?? currentCompetition.location ?? "";

    if (!formData.name || !formData.startDate || !formData.endDate) {
      dispatch(
        setNotification({
          message:
            t("notifications.missingRequired"),
          stateType: "error",
        })
      );
      return;
    }

    if (Object.keys(updates).length === 0) {
      dispatch(
        setNotification({
          message: t("notifications.noChanges"),
          stateType: "error",
        })
      );
      return;
    }

    // ⬅️ ONLY REQUIRED FIX: when ruleset changes, reload rules
    if (updates.ruleset) {
      dispatch(setRules(updates.ruleset));
      dispatch(loadRulesData(updates.ruleset));
    }

    dispatch(updateCompetitionAsync(currentCompetition.id, updates));
  };

  const handleDelete = () => {
    if (!currentCompetition) return;
    if (!confirm(t("notifications.deleteCompetition"))) return;
    dispatch(deleteCompetitionAsync(currentCompetition.id));
  };

  const SELECT_NEW = "__new__";

  const handleSelectChange = (e) => {
    const value = e.target.value;
    if (value === SELECT_NEW) {
      dispatch(selectCompetitionAsync(null));
      return;
    }
    dispatch(selectCompetitionAsync(value));
  };

  return (
    <div>
      <div className="max-w-3xl mb-2 flex items-center gap-4">
        <label className="text-gray-700 font-semibold text-lg whitespace-nowrap">
            {t("competition.selectCompetition") || "Select competition"}:
        </label>

          <select
            value={
              currentCompetition?.id != null
                ? String(currentCompetition.id)
                : SELECT_NEW
            }
            onChange={handleSelectChange}
            className="flex-1 px-4 py-2 rounded-xl shadow-sm
               focus:ring-2 focus:ring-blue-500 focus:border-blue-500
               text-gray-800 bg-blue-50 cursor-pointer"
          >
            <option value={SELECT_NEW}
            className="text-gray-500">
              {t("competition.newCompetition") || "— New competition —"}
            </option>

            {competitions.map((c) => (
              <option key={String(c.id)} value={String(c.id)}>
                {c.name} {c.startDate ? `(${c.startDate})` : ""}
              </option>
            ))}
          </select>
      </div>

      <CompetitionForm
        values={formData}
        onChange={handleChange}
        readOnly={false}
      />

      <div style={{ marginTop: 16 }}>
        {!currentCompetition ? (
          <PrimaryButton type="button" onClick={handleCreate}>
            {t("competition.create")}
          </PrimaryButton>
        ) : (
          <>
            <PrimaryButton
              type="button"
              onClick={handleModify}
              disabled={!isModified()}
              title={
                !isModified()
                  ? t("notifications.noChanges")
                  : t("competition.saveModifications")
              }
            >
              {t("competition.modify")}
            </PrimaryButton>

            <DangerButton
              className="ml-4 text-red-600"
              type="button"
              onClick={handleDelete}
            >
              {t("competition.delete")}
            </DangerButton>
            
          </>
        )}
      </div>
    </div>
  );
}
