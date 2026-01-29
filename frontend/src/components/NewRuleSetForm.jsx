import { useState } from "react";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { createNewRuleset } from "../actions/thunk/rulesAsyncActions";

export default function NewRulesetForm({ existingRulesets = [], onCreated, onCancel }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const [name, setName] = useState("");
  const [baseRuleset, setBaseRuleset] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || loading) return;

    const trimmed = name.trim();

    const exists = existingRulesets.some(
      (rs) => (typeof rs === "string" ? rs : rs.key) === trimmed
    );

    console.log("exists", existingRulesets)

    if (exists) {
      alert(t("rules.nameExists"));
      return;
    }

    setLoading(true);

    try {
      await dispatch(createNewRuleset(trimmed, baseRuleset || null));
      onCreated(trimmed);
    } catch (err) {
      console.error("Failed to create ruleset:", err);
      alert(t("rules.failedToCreate"));
    } finally {
      setLoading(false);
    }
  };

  return (
  <form onSubmit={handleSubmit} className="container">
    <div className="form-group">
      <label className="form-label">
        {t("rules.rulesetName")}:
        <input
          className="form-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </label>
    </div>

    <div className="form-group">
      <label className="form-label">
        {t("rules.baseRuleset")}:
        <select
          className="form-select"
          value={baseRuleset}
          onChange={(e) => setBaseRuleset(e.target.value)}
        >
          <option value="">{t("rules.none")}</option>
          {existingRulesets.map((item) => {
            const key = typeof item === "string" ? item : item.key;
            const label = typeof item === "string" ? item : (item.name || item.key);

            return (
              <option key={key} value={key}>
                {label}
              </option>
            );
          })}
        </select>
      </label>
    </div>

    <div style={{ display: "flex", gap: "8px" }}>
      <button
        type="submit"
        className="btn-primary"
        disabled={loading}
      >
        {loading ? t("common.saving") : t("common.create")}
      </button>

      <button
        type="button"
        className="btn-tertiary"
        onClick={onCancel}
      >
        {t("common.cancel")}
      </button>
    </div>
  </form>
);
}