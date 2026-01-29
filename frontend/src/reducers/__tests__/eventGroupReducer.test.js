import { describe, test, expect } from "@jest/globals";

const { default: eventGroupReducer } = await import("../eventGroupReducer.jsx");

describe("eventGroupReducer", () => {
  test("returns initial state on init", () => {
    expect(eventGroupReducer(undefined, { type: "@@INIT" })).toEqual({
      byId: {},
      allIds: [],
    });
  });

  test("SET_EVENT_GROUPS builds byId/allIds (normalizes id)", () => {
    const groups = [{ id: "g1", name: "A" }, { id: "g2", name: "B" }];

    const next = eventGroupReducer(undefined, {
      type: "SET_EVENT_GROUPS",
      payload: groups,
    });

    expect(next.allIds).toEqual(["g1", "g2"]);
    expect(next.byId.g1).toEqual({ id: "g1", name: "A" });
  });

  test("CLEAR_EVENT_GROUPS resets to empty", () => {
    const prev = { byId: { g1: { id: "g1" } }, allIds: ["g1"] };
    const next = eventGroupReducer(prev, { type: "CLEAR_EVENT_GROUPS" });
    expect(next).toEqual({ byId: {}, allIds: [] });
  });

  test("ADD_GROUP adds to byId and allIds, avoids duplicate allIds", () => {
    const prev = { byId: {}, allIds: [] };
    const g = { id: "g1", name: "Group 1", competitionId: "C1", eventIds: [] };

    const next = eventGroupReducer(prev, { type: "ADD_GROUP", payload: g });
    expect(next.allIds).toEqual(["g1"]);
    expect(next.byId.g1).toEqual(g);

    const again = eventGroupReducer(next, { type: "ADD_GROUP", payload: g });
    expect(again.allIds).toEqual(["g1"]);
  });

  test("UPDATE_GROUP merges updates if group exists", () => {
    const prev = { byId: { g1: { id: "g1", name: "Old" } }, allIds: ["g1"] };

    const next = eventGroupReducer(prev, {
      type: "UPDATE_GROUP",
      payload: { groupId: "g1", updates: { name: "New" } },
    });

    expect(next.byId.g1).toEqual({ id: "g1", name: "New" });
  });

  test("UPDATE_GROUP does nothing if group missing", () => {
    const prev = { byId: {}, allIds: [] };
    const next = eventGroupReducer(prev, {
      type: "UPDATE_GROUP",
      payload: { groupId: "missing", updates: { name: "X" } },
    });
    expect(next).toBe(prev);
  });

  test("DELETE_GROUP removes from byId and allIds", () => {
    const prev = {
      byId: { g1: { id: "g1" }, g2: { id: "g2" } },
      allIds: ["g1", "g2"],
    };

    const next = eventGroupReducer(prev, { type: "DELETE_GROUP", payload: "g1" });

    expect(next.byId.g1).toBeUndefined();
    expect(next.allIds).toEqual(["g2"]);
  });

  test("ADD_EVENT_TO_GROUP removes event from other groups in same competition, adds to target, avoids duplicates", () => {
    const prev = {
      byId: {
        g1: { id: "g1", competitionId: "C1", eventIds: [10] },
        g2: { id: "g2", competitionId: "C1", eventIds: [10, 11] },
        g3: { id: "g3", competitionId: "C2", eventIds: [10] }, // different competition should keep 10
      },
      allIds: ["g1", "g2", "g3"],
    };

    const next = eventGroupReducer(prev, {
      type: "ADD_EVENT_TO_GROUP",
      payload: { groupId: "g1", eventId: 11 },
    });

    // removed from g2 (same competition) and added to g1
    expect(next.byId.g1.eventIds).toEqual(expect.arrayContaining([10, 11]));
    expect(next.byId.g2.eventIds).toEqual([10]); // 11 removed
    expect(next.byId.g3.eventIds).toEqual([10]); // unchanged (different competition)

    // add again should not duplicate
    const again = eventGroupReducer(next, {
      type: "ADD_EVENT_TO_GROUP",
      payload: { groupId: "g1", eventId: 11 },
    });
    const count11 = again.byId.g1.eventIds.filter((x) => x === 11).length;
    expect(count11).toBe(1);
  });

  test("REMOVE_EVENT_FROM_GROUP removes eventId from that group", () => {
    const prev = {
      byId: { g1: { id: "g1", eventIds: [1, 2] } },
      allIds: ["g1"],
    };

    const next = eventGroupReducer(prev, {
      type: "REMOVE_EVENT_FROM_GROUP",
      payload: { groupId: "g1", eventId: 2 },
    });

    expect(next.byId.g1.eventIds).toEqual([1]);
  });

  test("DELETE_EVENT removes eventId from all groups that include it", () => {
    const prev = {
      byId: {
        g1: { id: "g1", eventIds: [1, 2] },
        g2: { id: "g2", eventIds: [2] },
      },
      allIds: ["g1", "g2"],
    };

    const next = eventGroupReducer(prev, { type: "DELETE_EVENT", payload: 2 });

    expect(next.byId.g1.eventIds).toEqual([1]);
    expect(next.byId.g2.eventIds).toEqual([]);
  });
});
