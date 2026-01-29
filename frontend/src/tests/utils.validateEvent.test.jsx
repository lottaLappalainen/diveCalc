import { validateEvent } from "../../src/utils/validateEvent";

describe("validateEvent", () => {
  const t = (key, params) => {
    if (params) return `${key}(${JSON.stringify(params)})`;
    return key;
  };

  test("returns error when event is null or undefined", () => {
    expect(validateEvent(null, t)).toEqual(["checkEvent.noEventSelected"]);
    expect(validateEvent(undefined, t)).toEqual(["checkEvent.noEventSelected"]);
  });

  test("returns error when there are no divers", () => {
    const event = {
      dives: 3,
      divers: [],
      judges: [{ role: "Judge" }],
    };
    expect(validateEvent(event, t)).toContain("checkEvent.errorNoDivers");
  });

  test("returns error when diver dive count does not match event.dives", () => {
    const event = {
      dives: 3,
      divers: [
        { firstName: "John", lastName: "Doe", dives: [1, 2], order: 1 },
      ],
      judges: [{ role: "Judge" }],
    };
    const errors = validateEvent(event, t);
    expect(errors).toContain(
      `checkEvent.errorDiveCount({"diver":"Doe John","have":2,"need":3})`
    );
  });

  test("does not return dive count error when correct", () => {
    const event = {
      dives: 2,
      divers: [
        { firstName: "Jane", lastName: "Smith", dives: [1, 2], order: 1 },
      ],
      judges: [{ role: "Judge" }],
    };
    const errors = validateEvent(event, t);
    expect(errors).not.toContain(
      `checkEvent.errorDiveCount({"diver":"Smith Jane","have":2,"need":2})`
    );
  });

  test("returns error when some divers have missing order", () => {
    const event = {
      dives: 1,
      divers: [
        { firstName: "Alice", lastName: "A", dives: [1], order: 0 },
        { firstName: "Bob", lastName: "B", dives: [1], order: 1 },
      ],
      judges: [{ role: "Judge" }],
    };
    const errors = validateEvent(event, t);
    expect(errors).toContain("checkEvent.errorOrderMissing");
  });

  test("returns error when there are no judges", () => {
    const event = {
      dives: 1,
      divers: [{ firstName: "Charlie", lastName: "C", dives: [1], order: 1 }],
      judges: [],
    };
    const errors = validateEvent(event, t);
    expect(errors).toContain("checkEvent.errorNoJudges");
  });

  test("ignores non-judge roles", () => {
    const event = {
      dives: 1,
      divers: [{ firstName: "Dan", lastName: "D", dives: [1], order: 1 }],
      judges: [{ role: "spectator" }],
    };
    const errors = validateEvent(event, t);
    expect(errors).toContain("checkEvent.errorNoJudges");
  });

  test("valid event returns empty array", () => {
    const event = {
      dives: 2,
      divers: [
        { firstName: "Eve", lastName: "E", dives: [1, 2], order: 1 },
        { firstName: "Frank", lastName: "F", dives: [1, 2], order: 2 },
      ],
      judges: [{ role: "Judge" }, { role: "tuomari" }],
    };
    expect(validateEvent(event, t)).toEqual([]);
  });

  test("works if diver dives array is missing (treated as 0)", () => {
    const event = {
      dives: 2,
      divers: [{ firstName: "George", lastName: "G", order: 1 }],
      judges: [{ role: "Judge" }],
    };
    const errors = validateEvent(event, t);
    expect(errors).toContain(
      `checkEvent.errorDiveCount({"diver":"G George","have":0,"need":2})`
    );
  });
});
