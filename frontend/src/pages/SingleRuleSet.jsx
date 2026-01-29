import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import RuleForm from "../components/RuleForm";
import { loadRulesData, saveRulesData } from "../actions/thunk/rulesAsyncActions";
import usePagination from "../utils/usePagination";

export default function SingleRuleset() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const { ruleset } = useParams();
  const rulesData = useSelector((s) => s.rules.rulesData);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isNewCategory, setIsNewCategory] = useState(false);
  const [activeTab, setActiveTab] = useState("categories");

  const [categorySearch, setCategorySearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState(new Set());

  const [ddOverrides, setDdOverrides] = useState({});
  const [editedDdOverrides, setEditedDdOverrides] = useState({});
  const [selectedDd, setSelectedDd] = useState(new Set());

  const PAGE_SIZE = 12;

  const filteredCategories = useMemo(() => {
    if (!rulesData?.categories) return [];
    const q = (categorySearch || "").toLowerCase();
    return rulesData.categories.filter((cat) => {
      const label =
        i18n.language === "fi"
          ? cat.category_label_fin || cat.category_label_en
          : cat.category_label_en || cat.category_label_fin;
      return (label || "").toLowerCase().includes(q);
    });
  }, [rulesData?.categories, categorySearch, i18n.language]);

  const ddEntries = useMemo(() => {
    if (!editedDdOverrides) return [];
    return Object.entries(editedDdOverrides)
      .reverse()
      .map(([key, value]) => ({ key, value }));
  }, [editedDdOverrides]);

  const {
    page: categoriesPage,
    setPage: setCategoriesPage,
    pagedData: pagedCategories,
    totalCount: totalCategories,
    totalPages: categoriesTotalPages,
  } = usePagination(filteredCategories, PAGE_SIZE);

  const {
    page: ddPage,
    setPage: setDdPage,
    pagedData: pagedDdEntries,
    totalCount: totalDd,
    totalPages: ddTotalPages,
  } = usePagination(ddEntries, PAGE_SIZE);

  useEffect(() => {
    if (ruleset) dispatch(loadRulesData(ruleset));
    setSelectedCategory(null);
    setIsNewCategory(false);
    setDdOverrides({});
    setEditedDdOverrides({});
    setSelectedCategories(new Set());
    setSelectedDd(new Set());
  }, [dispatch, ruleset]);

  useEffect(() => {
    if (rulesData?.dd_overrides) {
      setDdOverrides({ ...rulesData.dd_overrides });
      setEditedDdOverrides({ ...rulesData.dd_overrides });
    }
  }, [rulesData]);

  useEffect(() => setCategoriesPage(1), [categorySearch, setCategoriesPage]);
  useEffect(() => setDdPage(1), [editedDdOverrides, setDdPage]);

  if (!rulesData || !rulesData.categories) {
    return <p>{t("rules.loadingRules")}</p>;
  }

  const handleSubmitCategory = (updatedRule) => {
    const updatedCategories = isNewCategory
      ? [...rulesData.categories, updatedRule]
      : rulesData.categories.map((cat) =>
          cat.category_label_en === updatedRule.category_label_en ||
          cat.category_label_fin === updatedRule.category_label_fin
            ? { ...cat, ...updatedRule }
            : cat
        );

    dispatch(
      saveRulesData(ruleset, {
        ...rulesData,
        categories: updatedCategories,
        dd_overrides: ddOverrides,
      })
    );

    setSelectedCategory(null);
    setIsNewCategory(false);
    setSelectedCategories(new Set());
  };

  const handleDeleteSelectedCategories = () => {
    if (!selectedCategories.size) return;

    const updatedCategories = rulesData.categories.filter((cat) => {
      const label = i18n.language === "fi" ? cat.category_label_fin : cat.category_label_en;
      return !selectedCategories.has(label);
    });

    dispatch(
      saveRulesData(ruleset, {
        ...rulesData,
        categories: updatedCategories,
        dd_overrides: ddOverrides,
      })
    );

    setSelectedCategories(new Set());
  };

  const toggleSelectCategory = (label) => {
    const updated = new Set(selectedCategories);
    updated.has(label) ? updated.delete(label) : updated.add(label);
    setSelectedCategories(updated);
  };

  const handleDdOverrideChange = (key, value) => {
    setEditedDdOverrides((prev) => ({ ...prev, [key]: value }));
  };

  const toggleSelectDd = (key) => {
    const updated = new Set(selectedDd);
    updated.has(key) ? updated.delete(key) : updated.add(key);
    setSelectedDd(updated);
  };

  const handleDeleteSelectedDd = () => {
    const updated = { ...editedDdOverrides };
    selectedDd.forEach((key) => delete updated[key]);
    setEditedDdOverrides(updated);
    setSelectedDd(new Set());
  };

  const handleAddDdOverride = () => {
    const tempKey = `__new_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    setEditedDdOverrides((prev) => ({ ...prev, [tempKey]: "" }));
  };

  const handleSaveDdOverrides = () => {
    dispatch(saveRulesData(ruleset, { ...rulesData, dd_overrides: editedDdOverrides }));
    setDdOverrides({ ...editedDdOverrides });
    setSelectedDd(new Set());
  };

  if (selectedCategory) {
    return (
      <div style={{ padding: 16 }}>
        <button
          className="btn-back"
          style={{ marginBottom: 16 }}
          onClick={() => {
            setSelectedCategory(null);
            setIsNewCategory(false);
          }}
        >
          {t("common.back")}
        </button>

        <div className="container" style={{ padding: 24 }}>
          <RuleForm
            initialRule={selectedCategory}
            categoryLabel={
              i18n.language === "fi"
                ? selectedCategory.category_label_fin
                : selectedCategory.category_label_en
            }
            onSubmit={handleSubmitCategory}
          />

            {!isNewCategory && (
              <button className="btn-remove" onClick={handleDeleteSelectedCategories}>
                {t("common.delete")}
              </button>
            )}
          </div>
        </div>
    );
  }
  return (
    <div style={{ padding: 16 }}>
      <Link to="/rulesets" className="btn-back" style={{ marginBottom: 16 }}>
        {t("common.backToRulesets")}
      </Link>

      <h1>{rulesData.name || ruleset}</h1>

      <div className="nav-menu-container">
        <button
          className={`nav-menu-link ${activeTab === "categories" ? "active" : ""}`}
          onClick={() => setActiveTab("categories")}
        >
          {t("common.categories")}
        </button>
        <button
          className={`nav-menu-link ${activeTab === "dd_overrides" ? "active" : ""}`}
          onClick={() => setActiveTab("dd_overrides")}
        >
          {t("common.ddOverrides")}
        </button>
      </div>

      <div className="container" style={{ padding: 24 }}>
        {activeTab === "categories" && (
          <div>
            <div style={{ display: "flex", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
              <button
                className="btn-add"
                onClick={() => {
                  setSelectedCategory({});
                  setIsNewCategory(true);
                }}
              >
                {t("common.addCategory")}
              </button>

              <div style={{ flex: 1, minWidth: 200 }}>
                <input
                  type="text"
                  placeholder={t("common.search")}
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="form-input"
                />
              </div>

              {selectedCategories.size > 0 && (
                <button className="btn-remove" onClick={handleDeleteSelectedCategories}>
                  {t("common.deleteSelected", { count: selectedCategories.size })} (
                  {selectedCategories.size})
                </button>
              )}
            </div>

            <ul>
              {pagedCategories.map((cat, idx) => {
                const label =
                  i18n.language === "fi"
                    ? cat.category_label_fin || cat.category_label_en
                    : cat.category_label_en || cat.category_label_fin;
                return (
                  <li
                    key={idx}
                    className="list-item"
                    style={{ display: "flex", alignItems: "center", gap: "10px" }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.has(label)}
                      onChange={() => toggleSelectCategory(label)}
                      className="checkbox"
                    />
                    <button
                      onClick={() => setSelectedCategory(cat)}
                      style={{ cursor: "pointer", transition: "0.2s", borderBottom: "1px solid transparent" }}
                      onMouseOver={(e) => (e.target.style.borderBottom = "1px solid #888")}
                      onMouseOut={(e) => (e.target.style.borderBottom = "1px solid transparent")}
                    >
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>

            {totalCategories > PAGE_SIZE && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                <div className="pagination-info">
                  {t("pagination.showing", { count: PAGE_SIZE, total: totalCategories })}
                </div>
                <div className="pagination-controls">
                  <button
                    className="page-btn prev-btn"
                    onClick={() => setCategoriesPage(Math.max(1, categoriesPage - 1))}
                    disabled={categoriesPage <= 1}
                  >
                    ◀
                  </button>
                  {Array.from({ length: categoriesTotalPages }).map((_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        className={`page-btn ${p === categoriesPage ? "active" : ""}`}
                        onClick={() => setCategoriesPage(p)}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    className="page-btn next-btn"
                    onClick={() => setCategoriesPage(Math.min(categoriesTotalPages, categoriesPage + 1))}
                    disabled={categoriesPage >= categoriesTotalPages}
                  >
                    ▶
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "dd_overrides" && (
          <div>
            <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
              <button className="btn-add" onClick={handleAddDdOverride}>
                {t("common.add")}
              </button>
              <button className="btn-primary" onClick={handleSaveDdOverrides}>
                {t("common.save")}
              </button>

              {selectedDd.size > 0 && (
                <button className="btn-remove" onClick={handleDeleteSelectedDd}>
                  {t("common.deleteSelected", { count: selectedDd.size })} ({selectedDd.size})
                </button>
              )}
            </div>

            <ul>
              {pagedDdEntries.map(({ key, value }, idx) => (
                <li
                  // use stable idx as React key so inputs won't remount while editing the key string
                  key={idx}
                  className="list-item"
                  style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}
                >
                  <input
                    type="checkbox"
                    checked={selectedDd.has(key)}
                    onChange={() => toggleSelectDd(key)}
                    className="checkbox"
                  />
                  <input
                    type="text"
                    // show empty string for internal temporary keys that start with __new_
                    value={key.startsWith("__new_") ? "" : key}
                    onChange={(e) => {
                      const newKeyInput = e.target.value;
                      setEditedDdOverrides((prev) => {
                        // when renaming, keep the value associated with old key
                        const copy = { ...prev };
                        const oldVal = copy[key];
                        delete copy[key];
                        // if user typed an empty string, use a temp internal key to avoid collisions
                        if (!newKeyInput) {
                          const tempKey = `__new_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
                          copy[tempKey] = oldVal;
                        } else {
                          copy[newKeyInput] = oldVal;
                        }
                        return copy;
                      });
                    }}
                    style={{ width: "100px" }}
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleDdOverrideChange(key, e.target.value)}
                    style={{ width: "60px" }}
                  />
                </li>
              ))}
            </ul>

            {totalDd > PAGE_SIZE && (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                <div className="pagination-info">
                  {t("pagination.showing", { count: PAGE_SIZE, total: totalDd })}
                </div>
                <div className="pagination-controls">
                  <button
                    className="page-btn prev-btn"
                    onClick={() => setDdPage(Math.max(1, ddPage - 1))}
                    disabled={ddPage <= 1}
                  >
                    ◀
                  </button>
                  {Array.from({ length: ddTotalPages }).map((_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        className={`page-btn ${p === ddPage ? "active" : ""}`}
                        onClick={() => setDdPage(p)}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    className="page-btn next-btn"
                    onClick={() => setDdPage(Math.min(ddTotalPages, ddPage + 1))}
                    disabled={ddPage >= ddTotalPages}
                  >
                    ▶
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
