import { useMemo, useState, useCallback, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import TeamForm from "./TeamForm";
import { setNotification } from "../actions/notificationActions";
import { useTranslation } from "react-i18next";
import { fetchTeamsAsync, createTeamAsync } from "../actions/thunk/teamAsyncActions";


const CREATE_OPTION_VALUE = "__create__";

/**
 * @param {{
 *  label?: string;
 *  value?: number | null;
 *  onChange: (val: number | null) => void;
 *  required?: boolean;
 *  allowCreate?: boolean;
 *  name?: string;
 *  id?: string;
 *  helperText?: string;
 * }} props
 */
export default function TeamSelect({
  label = "Joukkue / Team",
  value = null,
  onChange,
  required = false,
  allowCreate = null,
  name = "team",
  id,
  helperText,
}) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const teams = useSelector((state) => state?.teams?.teams ?? []);
  const [showCreator, setShowCreator] = useState(false);
  const [draft, setDraft] = useState({});
  const [creatorError, setCreatorError] = useState("");

  useEffect(() => {
    if (!teams || teams.length === 0) {
      dispatch(fetchTeamsAsync());
    }
  }, [dispatch]);

  const selectId = id || `${name}-select`;

  const options = useMemo(
    () =>
      teams.map((t) => ({
        id: t.id,
        label: t.teamName || t.teamShortName || String(t.id),
      })),
    [teams]
  );

  const handleSelectChange = useCallback(
  (e) => {
    const next = e.target.value;

    // If user selects "Create Team"
    if (typeof allowCreate === "function" && next === CREATE_OPTION_VALUE) {
      onChange(null);      // clear current selection
      allowCreate();       // open modal in parent component
      return;
    }

    // Reset value if empty
    if (next === "") {
      onChange(null);
      return;
    }

    // Select existing team
    onChange(Number(next));
  },
  [allowCreate, onChange]
);


  // Validate draft data before saving
  const validateDraft = useCallback(() => {
    const missing = [];
    if (!draft.teamName || !draft.teamName.trim()) missing.push("teamName");
    if (!draft.teamShortName || !draft.teamShortName.trim()) missing.push("teamShortName");
    if (!draft.country || !draft.country.trim()) missing.push("country");
    return missing;
  }, [draft]);

  const handleSaveTeam = useCallback(async () => {
    const missing = validateDraft();
    if (missing.length) {
      const labels = {
        teamName: "Joukkueen nimi / Team name",
        teamShortName: "Lyhenne / Short name",
        country: "Maa / Country",
      };
      const msg =
        "Täytä pakolliset kentät / Please fill required fields: " +
        missing.map((k) => labels[k] || k).join(", ");
      setCreatorError(msg);
      dispatch(
        setNotification({
          message: msg,
          stateType: "error",
        })
      );
      return;
    }

    try {
      const team = await dispatch(createTeamAsync(draft)); // returns created team
      const created = team?.id;
      if (created) onChange(Number(created));
      setShowCreator(false);
      setDraft({});
      setCreatorError("");
    } catch {
      setCreatorError("Team creation failed.");
    }
  }, [dispatch, draft, onChange, validateDraft]);

  const selectValue = showCreator
    ? CREATE_OPTION_VALUE
    : value != null
    ? String(value)
    : "";

  return (
    <div>
      <label htmlFor={selectId}>
        {label}:
        <select
          id={selectId}
          name={name}
          value={selectValue}
          onChange={handleSelectChange}
          required={required}
          style={{ display: "block", marginTop: 4 }}
        >
          <option value="">
            {options.length > 0
              ? `-- ${t("teams.select")} --`
              : `-- ${t("teams.noTeams")} --`}
          </option>
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
          {allowCreate && (
            <option value={CREATE_OPTION_VALUE}>➕ {t("teams.createTeam")}</option>
          )}
        </select>
      </label>

      {helperText && (
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>{helperText}</div>
      )}

      
    </div>  );
}