import { checkAge } from "../utils/checkAge";

describe("checkAge utility", () => {
  const baseEvent = {
    year: 2025,
    rulesetData: {
      allowed_age: {
        min: 12,
        max: 18,
      },
    },
  };

  test("returns false if participant is missing", () => {
    expect(checkAge(null, baseEvent)).toBe(false);
    expect(checkAge(undefined, baseEvent)).toBe(false);
  });

  test("returns false if event is missing", () => {
    expect(checkAge({ birthYear: 2005 }, null)).toBe(false);
    expect(checkAge({ birthYear: 2005 }, undefined)).toBe(false);
  });

  test("returns false if birthYear is missing or invalid", () => {
    expect(checkAge({}, baseEvent)).toBe(false);
    expect(checkAge({ birthYear: "abc" }, baseEvent)).toBe(false);
    expect(checkAge({ birthYear: null }, baseEvent)).toBe(false);
  });

  test("returns true if allowed_age is missing", () => {
    const eventNoAge = { year: 2025, rulesetData: {} };
    expect(checkAge({ birthYear: 2005 }, eventNoAge)).toBe(true);
    const eventNoRuleset = { year: 2025 };
    expect(checkAge({ birthYear: 2005 }, eventNoRuleset)).toBe(true);
  });

  test("calculates age as of competition year (end of year)", () => {
    const participant = { birthYear: 2010 };
    const event = { year: 2025, rulesetData: { allowed_age: { min: 12 } } };
    // 2025 - 2010 = 15 → meets min 12
    expect(checkAge(participant, event)).toBe(true);
  });

  test("returns false if participant is younger than allowed min", () => {
    const participant = { birthYear: 2015 }; // age 10 in 2025
    expect(checkAge(participant, baseEvent)).toBe(false);
  });

  test("returns false if participant is older than allowed max", () => {
    const participant = { birthYear: 2000 }; // age 25 in 2025
    expect(checkAge(participant, baseEvent)).toBe(false);
  });

  test("returns true if participant is exactly at min age", () => {
    const participant = { birthYear: 2013 }; // age 12 in 2025
    expect(checkAge(participant, baseEvent)).toBe(true);
  });

  test("returns true if participant is exactly at max age", () => {
    const participant = { birthYear: 2007 }; // age 18 in 2025
    expect(checkAge(participant, baseEvent)).toBe(true);
  });

  test("handles only min or only max age", () => {
    const onlyMin = { year: 2025, rulesetData: { allowed_age: { min: 12 } } };
    expect(checkAge({ birthYear: 2014 }, onlyMin)).toBe(false);
    expect(checkAge({ birthYear: 2010 }, onlyMin)).toBe(true);

    const onlyMax = { year: 2025, rulesetData: { allowed_age: { max: 18 } } };
    expect(checkAge({ birthYear: 2007 }, onlyMax)).toBe(true);
    expect(checkAge({ birthYear: 2006 }, onlyMax)).toBe(false);
  });

  test("returns true if participant within range", () => {
    const participant = { birthYear: 2010 }; // age 15 in 2025
    expect(checkAge(participant, baseEvent)).toBe(true);
  });
});
