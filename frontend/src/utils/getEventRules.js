export function getEventRules(rulesData, eventCategoryLabel, lang = "en") {
  if (!rulesData) return null;

  const categoriesRoot =
    rulesData.categories ||
    (rulesData.world_aquatics && rulesData.world_aquatics.categories);
  if (!categoriesRoot) return null;

  const findRecursively = (obj) => {
    for (const key in obj) {
      const item = obj[key];
      if (item && typeof item === "object") {
        const label =
          lang === "fi"
            ? item.category_label_fin || item.category_label
            : item.category_label_en || item.category_label;
        if (label === eventCategoryLabel) return item;
        const found = findRecursively(item);
        if (found) return found;
      }
    }
    return null;
  };

  return findRecursively(categoriesRoot);
}
