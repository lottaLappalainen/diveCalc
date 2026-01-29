import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function RuleForm({ initialRule, onSubmit, onClear, onBack }) {
  const { t } = useTranslation();
  const [rule, setRule] = useState(initialRule || {});

  const requiredFields = ["category_label_en", "category_label_fin", "board", "event_type"];

  const displayFields = [
    "dives",
    "groups_required",
    "allowed_heights",
    "min_judges",
    "max_judges",
    "allowed_age",
    "max_dd",
    "restricted",
  ];

  useEffect(() => {
    setRule(initialRule || {});
  }, [initialRule]);

  const handleChange = (field, value) => setRule(prev => ({ ...prev, [field]: value }));

  const handleAgeChange = (subfield, value) => {
    setRule(prev => ({ ...prev, allowed_age: { ...(prev.allowed_age || {}), [subfield]: value ? Number(value) : null } }));
  };

  const handleRestrictedChange = (subfield, value) => {
    setRule(prev => ({ ...prev, restricted: { ...(prev.restricted || {}), [subfield]: value } }));
  };

  const isFormValid = () => requiredFields.every(f => rule[f] && rule[f] !== "");

  const handleSubmit = e => {
    e.preventDefault();
    if (!isFormValid()) return;

    if (!rule.duplicate_dives) rule.duplicate_dives = "False";

    onSubmit && onSubmit(rule);
  };

  const renderField = (key, value) => {
    if (key === "allowed_age") {
      return (
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1 }}>
            <label>{t("rules.ageMin")}:</label>
            <input type="number" value={value?.min ?? ""} onChange={e => handleAgeChange("min", e.target.value)} className="form-input" />
          </div>
          <div style={{ flex: 1 }}>
            <label>{t("rules.ageMax")}:</label>
            <input type="number" value={value?.max ?? ""} onChange={e => handleAgeChange("max", e.target.value)} className="form-input" />
          </div>
        </div>
      );
    }

    if (key === "allowed_heights" || key === "max_dd") {
      return (
        <input
          type="text"
          value={(value || []).join(", ")}
          onChange={e => handleChange(key, e.target.value.split(",").map(v => Number(v.trim())).filter(Boolean))}
          className="form-input"
        />
      );
    }

    if (key === "restricted") {
      const dives = value?.dives ?? "";
      const diffSum = value?.difficulty_limit_sum ?? "";
      return (
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1 }}>
            <label>{t("rules.restricted_difficulty_sum")}</label>
            <input type="number" value={diffSum} onChange={e => handleRestrictedChange("difficulty_limit_sum", e.target.value ? Number(e.target.value) : null)} className="form-input" />
          </div>
          <div style={{ flex: 1 }}>
            <label>{t("rules.restricted_dives_label")}</label>
            <input type="number" value={dives} onChange={e => handleRestrictedChange("dives", e.target.value ? Number(e.target.value) : null)} className="form-input" />
          </div>
        </div>
      );
    }

    return <input type={typeof value === "number" ? "number" : "text"} value={value ?? ""} onChange={e => handleChange(key, e.target.value || null)} className="form-input" />;
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-section-heading">{t("competition.rules")}</div>

      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <div style={{ flex: 1 }}>
          <label>{t("rules.category_label_fin")} *</label>
          <input type="text" value={rule.category_label_fin || ""} onChange={e => handleChange("category_label_fin", e.target.value)} className="form-input" />
        </div>
        <div style={{ flex: 1 }}>
          <label>{t("rules.category_label_en")} *</label>
          <input type="text" value={rule.category_label_en || ""} onChange={e => handleChange("category_label_en", e.target.value)} className="form-input" />
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <div style={{ flex: 1 }}>
          <label>{t("rules.board")} *</label>
          <select value={rule.board || ""} onChange={e => handleChange("board", e.target.value)} className="form-select">
            <option value=""></option>
            <option value="springboard">{t("rules.springboard")}</option>
            <option value="platform">{t("rules.platform")}</option>
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label>{t("rules.event_type")} *</label>
          <select value={rule.event_type || ""} onChange={e => handleChange("event_type", e.target.value)} className="form-select">
            <option value=""></option>
            <option value="individual">{t("rules.individual")}</option>
            <option value="synchronized">{t("rules.synchronized")}</option>
            <option value="team">{t("rules.team")}</option>
            <option value="mixed_team">{t("rules.mixed_team")}</option>
          </select>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <div style={{ flex: 1 }}>
          <label>{t("rules.dives")}</label>
          <input type="number" value={rule.dives ?? ""} onChange={e => handleChange("dives", e.target.value ? Number(e.target.value) : null)} className="form-input" />
        </div>
        <div style={{ flex: 1 }}>
          <label>{t("rules.groups_required")}</label>
          <input type="number" value={rule.groups_required ?? ""} onChange={e => handleChange("groups_required", e.target.value ? Number(e.target.value) : null)} className="form-input" />
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <div style={{ flex: 1 }}>
          <label>{t("rules.min_judges")} / {t("rules.max_judges")}</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input type="number" value={rule.min_judges ?? ""} onChange={e => handleChange("min_judges", e.target.value ? Number(e.target.value) : null)} className="form-input" />
            <input type="number" value={rule.max_judges ?? ""} onChange={e => handleChange("max_judges", e.target.value ? Number(e.target.value) : null)} className="form-input" />
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <label>{t("rules.ageMin")} / {t("rules.ageMax")}</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input type="number" placeholder="min" value={rule.allowed_age?.min ?? ""} onChange={e => handleAgeChange("min", e.target.value)} className="form-input" />
            <input type="number" placeholder="max" value={rule.allowed_age?.max ?? ""} onChange={e => handleAgeChange("max", e.target.value)} className="form-input" />
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <div style={{ flex: 1 }}>
          <label>{t("rules.allowed_heights")}</label>
          <input type="text" value={(rule.allowed_heights || []).join(", ")} onChange={e => handleChange("allowed_heights", e.target.value.split(",").map(v => Number(v.trim())).filter(Boolean))} className="form-input" />
        </div>
        <div style={{ flex: 1 }}>
          <label>{t("rules.max_dd")}</label>
          <input type="text" value={rule.max_dd ?? ""} onChange={e => handleChange("max_dd", e.target.value.split(",").map(v => Number(v.trim())).filter(Boolean))} className="form-input" />
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <div style={{ flex: 1 }}>
          <label>{t("rules.restricted_difficulty_sum")}</label>
          <input type="number" value={rule.restricted?.difficulty_limit_sum ?? ""} onChange={e => handleRestrictedChange("difficulty_limit_sum", e.target.value ? Number(e.target.value) : null)} className="form-input" />
        </div>
        <div style={{ flex: 1 }}>
          <label>{t("rules.restricted_dives_label")}</label>
          <input type="number" value={rule.restricted?.dives ?? ""} onChange={e => handleRestrictedChange("dives", e.target.value ? Number(e.target.value) : null)} className="form-input" />
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
        <div style={{ flex: 1 }}>
          <label>{t("rules.duplicate_dives")}:</label>
          <select value={rule.duplicate_dives || "False"} onChange={e => handleChange("duplicate_dives", e.target.value)} className="form-select">
            <option value="False">{t("rules.duplicate_dives_not_allowed")}</option>
            <option value="True">{t("rules.duplicate_dives_allowed")}</option>
            <option value="Position">{t("rules.duplicate_dives_allowed_position")}</option>
          </select>
        </div>
      </div>

      <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
        {rule.min_judges === 3 && (
          <label className="form-checkbox-label">
            <input type="checkbox" checked={rule.sum_three_judges || false} onChange={e => handleChange("sum_three_judges", e.target.checked)} className="checkbox" />
            {t("rules.sumThreeJudges")}
          </label>
        )}
        <label className="form-checkbox-label">
          <input type="checkbox" checked={rule.allow_bonus || false} onChange={e => handleChange("allow_bonus", e.target.checked)} className="checkbox" />
          {t("rules.allowBonus")}
        </label>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button type="submit" className="btn-primary" disabled={!isFormValid()}>{t("rules.saveChanges")}</button>
        {onClear && <button type="button" className="btn-delete" onClick={onClear}>{t("rules.clearForm")}</button>}
        {onBack && <button type="button" className="btn-back" onClick={onBack}>{t("common.back")}</button>}
      </div>
    </form>
  );
}
