import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import RuleForm from "./RuleForm";
import { updateEventAsync } from "../actions/thunk/eventAsyncActions";

export default function EventRules({ event, onBack }) {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [rule, setRule] = useState(null);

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
    if (!event || !event.rulesetData) return;

    const found = event.rulesetData;

    const merged = {
      category_label_en: found.category_label_en || "",
      category_label_fin: found.category_label_fin || "",
      board: found.board || "",
      event_type: found.event_type || "",
      duplicate_dives: found.duplicate_dives || "False",
      sum_three_judges: found.sum_three_judges || false,
      allow_bonus: found.allow_bonus || false,
      ...displayFields.reduce((acc, key) => {
        acc[key] = found[key] ?? null;
        return acc;
      }, {}),
    };

    setRule(merged);
  }, [event]);

  const handleSubmit = async (updatedRule) => {
    try {
      const updatedEvent = {
        ...event,
        rulesetData: {
          ...event.rulesetData,
          ...updatedRule,
        },
      };
      await dispatch(updateEventAsync(event.id, { rulesetData: updatedEvent.rulesetData }));
      alert(t("rules.updatedSuccess"));
    } catch (err) {
      console.error("Failed to update event rules:", err);
      alert(t("rules.updatedFail"));
    }
  };

  const handleClear = () => {
    setRule({
      category_label_en: "",
      category_label_fin: "",
      board: "",
      event_type: "",
      duplicate_dives: "False",
      sum_three_judges: false,
      allow_bonus: false,
      ...displayFields.reduce((acc, key) => {
        acc[key] = null;
        return acc;
      }, {}),
    });
  };

  if (!rule)
    return <p>{t("rules.loadingCategory", { category: event?.category })}</p>;

  return (
    <RuleForm
      initialRule={rule}
      onSubmit={handleSubmit}
      onClear={handleClear}
      onBack={onBack}
    />
  );
}
