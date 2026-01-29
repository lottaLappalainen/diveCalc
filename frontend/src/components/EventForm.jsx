import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { toDateTimeLocal } from "../utils/date";

export default function EventForm({ initialData = {}, onChange }) {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    eventType: "normal", 
    category: "",
    competitionType: "1 erä",
    eventName: "",
    eventNumber: "",
    startTime: "",
    endTime: "",
    ...initialData,
  });

  const { rulesData } = useSelector((state) => state.rules);

  useEffect(() => {
    let cat =
      initialData.category ||
      initialData.category_label_en ||
      initialData.category_label_fin ||
      "";

    setFormData((prev) => ({
      ...prev,
      ...initialData,
      eventType: initialData.eventType || "normal",
      category: cat || prev.category || "",
    }));
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData };

    // Keep raw datetime-local strings to validate in parent
    if (name === "startTime" || name === "endTime") {
      updated[name] = value;
    } else if (name === "category") {
      updated[name] = value;
      if (!formData.eventName || formData.eventName === formData.category) {
        updated.eventName = value;
      }
    } else {
      updated[name] = value;
    }

    setFormData(updated);
    onChange?.(updated);
  };

  const collectCategoryLabels = (obj, categories = []) => {
    if (!obj || typeof obj !== "object") return categories;
    for (const key in obj) {
      const value = obj[key];
      if (value && typeof value === "object") {
        const label =
          i18n.language === "fi"
            ? value.category_label_fin || value.category_label
            : value.category_label_en || value.category_label;
        if (label) categories.push({ label, event_type: value.event_type });
        collectCategoryLabels(value, categories);
      }
    }
    return categories;
  };

  const categoryOptions = useMemo(() => {
    if (!rulesData) return [];

    let allCategories = [];
    if (rulesData.levels) {
      Object.values(rulesData.levels).forEach((level) => {
        if (!level.events) return;
        Object.values(level.events).forEach((ev) => {
          if (ev) {
            const label =
              i18n.language === "fi"
                ? ev.category_label_fin || ev.category_label
                : ev.category_label_en || ev.category_label;
            if (label) allCategories.push({ label, event_type: ev.event_type });
          }
        });
      });
    } else {
      const categoriesRoot =
        rulesData.categories ||
        (rulesData.world_aquatics && rulesData.world_aquatics.categories);
      if (categoriesRoot) {
        allCategories = collectCategoryLabels(categoriesRoot, []);
      }
    }

    if (formData.eventType) {
      const filtered = allCategories.filter((c) => {
        if (formData.eventType === "normal") return c.event_type === "individual";
        if (formData.eventType === "synchronized") return c.event_type === "synchronized";
        if (formData.eventType === "team") return c.event_type === "team";
        if (formData.eventType === "mixed_team") return c.event_type === "mixed_team";
        return false;
      });
      return Array.from(new Set(filtered.map((c) => c.label)));
    }

    return [];
  }, [rulesData, i18n.language, formData.eventType]);

return (
  <div>
    <div className="form-group">
      <label className="form-label">
        {t("eventForm.eventType")}:
        <select
          name="eventType"
          className="form-select"
          value={formData.eventType}
          onChange={handleChange}
          required
        >
          <option value="normal">{t("eventForm.eventTypeNormal")}</option>
          <option value="synchronized">
            {t("eventForm.eventTypeSynchronized")}
          </option>
          <option value="team">{t("eventForm.eventTypeTeam")}</option>
          <option value="mixed_team">{t("eventForm.eventTypeMixedTeam")}</option>
        </select>
      </label>
    </div>

    <div className="form-group">
      <label className="form-label">
        {t("eventForm.category")}:
        <select
          name="category"
          className="form-select"
          value={formData.category || ""}
          onChange={handleChange}
          required
          disabled={!categoryOptions.length}
        >
          <option value="">
            {categoryOptions.length
              ? t("eventForm.selectPlaceholder")
              : t("eventForm.noCategories")}
          </option>
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </label>
    </div>

    <div className="form-group">
      <label className="form-label">
        {t("eventForm.competitionType")}:
        <select
          name="competitionType"
          className="form-select"
          value={formData.competitionType}
          onChange={handleChange}
          required
        >
          <option value="1 erä">{t("eventForm.oneRound")}</option>
          <option value="2 erää">{t("eventForm.twoRounds")}</option>
        </select>
      </label>
    </div>

    <hr />

    <div className="form-group">
      <label className="form-label">
        {t("eventForm.eventName")}:
        <input
          type="text"
          name="eventName"
          className="form-input"
          value={formData.eventName}
          onChange={handleChange}
          required
        />
      </label>
    </div>

    <div className="form-group">
      <label className="form-label">
        {t("eventForm.eventNumber")}:
        <input
          type="text"
          name="eventNumber"
          className="form-input"
          value={formData.eventNumber}
          onChange={handleChange}
          required
        />
      </label>
    </div>

    <hr />

    <div className="form-group">
      <label className="form-label">
        {t("eventForm.startTime")}:
        <input
          type="datetime-local"
          name="startTime"
          className="form-input"
          value={toDateTimeLocal(formData.startTime)}
          onChange={handleChange}
          required
        />
      </label>
    </div>

    <div className="form-group">
      <label className="form-label">
        {t("eventForm.endTime")}:
        <input
          type="datetime-local"
          name="endTime"
          className="form-input"
          value={toDateTimeLocal(formData.endTime)}
          onChange={handleChange}
          required
        />
      </label>
    </div>
  </div>
);
}
