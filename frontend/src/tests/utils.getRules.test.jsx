import { getEventRules } from "../utils/getEventRules";

// Example rules data
const exampleRulesData = {
  name: "FinnCup",
  categories: [
    { category_label_en: "Level 1 (under 9), 1m", category_label_fin: "Taso 1 (alle 9v), 1m", dives: 3 },
    { category_label_en: "Level 2 (under 13), 3m", category_label_fin: "Taso 2 (alle 13v), 3m", dives: 4 },
    { category_label_en: "Elite level, 3m", category_label_fin: "Huipputaso, 3m", dives: 6 },
    { category_label_en: "Recreational level 25+, platforms", category_label_fin: "Harrastetaso 25+, kerrokset", dives: 4 },
    // nested category for testing recursion
    {
      group: {
        category_label_en: "Nested level, 1m",
        category_label_fin: "Sisäkkäinen taso, 1m",
        dives: 2
      }
    }
  ],
  dd_overrides: { "100A": 1, "200C": 1.1 }
};

describe("getEventRules", () => {
  test("returns null if rulesData is null or undefined", () => {
    expect(getEventRules(null, "Level 1 (under 9), 1m")).toBeNull();
    expect(getEventRules(undefined, "Level 1 (under 9), 1m")).toBeNull();
  });

  test("returns null if categories are missing", () => {
    const data = { name: "Empty" };
    expect(getEventRules(data, "Level 1 (under 9), 1m")).toBeNull();
  });

  test("finds category by English label", () => {
    const category = getEventRules(exampleRulesData, "Level 2 (under 13), 3m", "en");
    expect(category).toBeDefined();
    expect(category.dives).toBe(4);
    expect(category.category_label_en).toBe("Level 2 (under 13), 3m");
  });

  test("finds category by Finnish label", () => {
    const category = getEventRules(exampleRulesData, "Taso 2 (alle 13v), 3m", "fi");
    expect(category).toBeDefined();
    expect(category.dives).toBe(4);
    expect(category.category_label_fin).toBe("Taso 2 (alle 13v), 3m");
  });

  test("returns null for non-existent category label", () => {
    const category = getEventRules(exampleRulesData, "Non-existent label", "en");
    expect(category).toBeNull();
  });

  test("defaults to English when lang is not provided", () => {
    const category = getEventRules(exampleRulesData, "Level 1 (under 9), 1m");
    expect(category).toBeDefined();
    expect(category.category_label_en).toBe("Level 1 (under 9), 1m");
  });

  test("finds category nested inside an object recursively", () => {
    const category = getEventRules(exampleRulesData, "Nested level, 1m", "en");
    expect(category).toBeDefined();
    expect(category.dives).toBe(2);
  });

  test("works with an empty categories array", () => {
    const data = { categories: [] };
    expect(getEventRules(data, "Level 1 (under 9), 1m")).toBeNull();
  });
});
