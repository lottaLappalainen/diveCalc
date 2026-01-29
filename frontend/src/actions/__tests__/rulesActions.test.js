import { describe, test, expect } from "@jest/globals";

const actions = await import("../rulesActions.jsx");

describe("rulesActions", () => {
  test("setRules returns SET_RULES with payload", () => {
    expect(actions.setRules("FINA")).toEqual({
      type: actions.SET_RULES,
      payload: "FINA",
    });
  });

  test("setRulesData returns SET_RULES_DATA with payload", () => {
    const data = { a: 1 };
    expect(actions.setRulesData(data)).toEqual({
      type: actions.SET_RULES_DATA,
      payload: data,
    });
  });

  test("setAvailableRules returns SET_AVAILABLE_RULES with payload", () => {
    const keys = ["A", "B"];
    expect(actions.setAvailableRules(keys)).toEqual({
      type: actions.SET_AVAILABLE_RULES,
      payload: keys,
    });
  });
});
