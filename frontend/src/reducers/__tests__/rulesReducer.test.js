import { describe, test, expect } from "@jest/globals";

const { default: rulesReducer } = await import("../rulesReducer.jsx");

describe("rulesReducer", () => {
  test("returns initial state on init", () => {
    expect(rulesReducer(undefined, { type: "@@INIT" })).toEqual({
      selectedRules: "",
      rulesData: null,
      availableRules: [],
    });
  });

  test("SET_RULES sets selectedRules (or '' if falsy) and clears rulesData", () => {
    const prev = {
      selectedRules: "old",
      rulesData: { some: "data" },
      availableRules: ["a"],
    };

    const next = rulesReducer(prev, { type: "SET_RULES", payload: "newRules" });

    expect(next).toEqual({
      selectedRules: "newRules",
      rulesData: null, // cleared
      availableRules: ["a"],
    });

    const next2 = rulesReducer(prev, { type: "SET_RULES", payload: null });
    expect(next2.selectedRules).toBe("");
    expect(next2.rulesData).toBeNull();
  });

  test("SET_RULES_DATA sets rulesData", () => {
    const prev = {
      selectedRules: "r1",
      rulesData: null,
      availableRules: [],
    };

    const data = { hello: "world" };

    const next = rulesReducer(prev, { type: "SET_RULES_DATA", payload: data });

    expect(next.rulesData).toEqual(data);
    expect(next.selectedRules).toBe("r1");
  });

  test("SET_AVAILABLE_RULES sets availableRules (or [] if falsy)", () => {
    const prev = {
      selectedRules: "",
      rulesData: null,
      availableRules: ["x"],
    };

    const next = rulesReducer(prev, {
      type: "SET_AVAILABLE_RULES",
      payload: ["a", "b"],
    });

    expect(next.availableRules).toEqual(["a", "b"]);

    const next2 = rulesReducer(prev, {
      type: "SET_AVAILABLE_RULES",
      payload: null,
    });

    expect(next2.availableRules).toEqual([]);
  });

  test("unknown action returns same state reference", () => {
    const prev = {
      selectedRules: "r",
      rulesData: { a: 1 },
      availableRules: ["x"],
    };

    const next = rulesReducer(prev, { type: "UNKNOWN" });
    expect(next).toBe(prev);
  });
});
