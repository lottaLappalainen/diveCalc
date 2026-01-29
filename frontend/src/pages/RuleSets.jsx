import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  loadAvailableRulesets,
  deleteRuleset,
} from "../actions/thunk/rulesAsyncActions";
import NewRulesetForm from "../components/NewRuleSetForm";

export default function RuleSets() {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const availableRules = useSelector((s) => s.rules.availableRules);

  const [showNewForm, setShowNewForm] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(new Set());

  const protectedRulesets = ["finncup", "world_aquatics"];

  useEffect(() => {
    dispatch(loadAvailableRulesets());
  }, [dispatch]);

  const toggleSelect = (key) => {
    if (protectedRulesets.includes(key.toLowerCase())) return; 
    const updated = new Set(selected);
    updated.has(key) ? updated.delete(key) : updated.add(key);
    setSelected(updated);
  };

  const deleteSelected = async () => {
    if (selected.size === 0) return;

    const ok = window.confirm(t("rules.confirmDeleteRuleset"));
    if (!ok) return;

    for (const key of selected) {
      if (!protectedRulesets.includes(key.toLowerCase())) {
        await dispatch(deleteRuleset(key));
      }
    }
    setSelected(new Set());
  };

  const filtered =
    search.trim() === ""
      ? availableRules
      : availableRules.filter((r) =>
          r.toLowerCase().includes(search.toLowerCase())
        );

  return (
    <div style={{ padding: "1rem" }}>
      <h1 className="header" style={{ marginBottom: "1rem" }}>RuleSets</h1>

      {!showNewForm && (
        <div className="container">

          <button className="btn btn-add" onClick={() => setShowNewForm(true)}>
            {t("rules.addNewRuleset")}
          </button>

          <div className="search-input-container" style={{ marginLeft: "1rem" }}>
            <input
              type="text"
              placeholder={t("common.search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
            />
          </div>

          {selected.size > 0 && (
            <button
              className="btn btn-remove"
              onClick={deleteSelected}
              style={{ marginLeft: "1rem" }}
            >
              {t("common.deleteSelected")} ({selected.size})
            </button>
          )}

          <ul style={{ marginTop: "1rem" }}>
            {filtered.length === 0 && <li>{t("common.noResults")}</li>}

            {filtered.map((key) => {
              const locked = protectedRulesets.includes(key.toLowerCase());
              const isSelected = selected.has(key);

              return (
                <li
                  key={key}
                  className="list-item"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  {!locked && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(key)}
                      className="checkbox"
                    />
                  )}

                  <Link to={`/rulesets/${key}`} style={{ flex: 1 }}>
                    {key}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {showNewForm && (
        <NewRulesetForm
          existingRulesets={availableRules}
          onCreated={() => setShowNewForm(false)}
          onCancel={() => setShowNewForm(false)}
        />
      )}
    </div>
  );
}
