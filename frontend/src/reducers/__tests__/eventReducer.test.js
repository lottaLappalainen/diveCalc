import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("uuid", () => ({
  v4: jest.fn(() => "uuid_event_1"),
}));

const { default: eventReducer } = await import("../eventReducer.jsx");

describe("eventReducer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns initial state for unknown action", () => {
    const state = eventReducer(undefined, { type: "@@INIT" });
    expect(state).toEqual({ byId: {}, allIds: [] });
  });

  test("CLEAR_EVENTS resets to empty with competitionId null", () => {
    const prev = {
      byId: { 1: { id: 1 } },
      allIds: [1],
      competitionId: "C1",
    };

    const next = eventReducer(prev, { type: "CLEAR_EVENTS" });

    expect(next).toEqual({ byId: {}, allIds: [], competitionId: null });
  });

  test("ADD_EVENT adds event, sets competitionId from payload, avoids duplicate allIds", () => {
    const prev = { byId: {}, allIds: [], competitionId: null };

    const action = {
      type: "ADD_EVENT",
      payload: { id: 10, name: "E1", competitionId: "C9" },
    };

    const next = eventReducer(prev, action);

    expect(next.byId[10]).toEqual({ id: 10, name: "E1", competitionId: "C9" });
    expect(next.allIds).toEqual([10]);
    expect(next.competitionId).toBe("C9");

    const again = eventReducer(next, action);
    expect(again.allIds).toEqual([10]); // no duplicates
  });

  test("ADD_EVENT generates uuid when payload.id missing", async () => {
    const prev = { byId: {}, allIds: [], competitionId: null };

    const next = eventReducer(prev, {
      type: "ADD_EVENT",
      payload: { name: "NoId", competitionId: "C1" },
    });

    expect(next.allIds).toEqual(["uuid_event_1"]);
    expect(next.byId["uuid_event_1"]).toEqual({
      id: "uuid_event_1",
      name: "NoId",
      competitionId: "C1",
    });
  });

  test("ADD_EVENT keeps existing competitionId if payload.competitionId missing", () => {
    const prev = { byId: {}, allIds: [], competitionId: "C_EXISTING" };

    const next = eventReducer(prev, {
      type: "ADD_EVENT",
      payload: { id: 1, name: "E", competitionId: undefined },
    });

    expect(next.competitionId).toBe("C_EXISTING");
  });

  test("UPDATE_EVENT merges updates when event exists", () => {
    const prev = {
      byId: { 5: { id: 5, name: "Old", x: 1 } },
      allIds: [5],
      competitionId: "C1",
    };

    const next = eventReducer(prev, {
      type: "UPDATE_EVENT",
      payload: { eventId: 5, updates: { name: "New", y: 2 } },
    });

    expect(next.byId[5]).toEqual({ id: 5, name: "New", x: 1, y: 2 });
    expect(next.allIds).toEqual([5]); // copied
  });

  test("UPDATE_EVENT does nothing if event missing", () => {
    const prev = { byId: {}, allIds: [] };
    const next = eventReducer(prev, {
      type: "UPDATE_EVENT",
      payload: { eventId: 999, updates: { name: "X" } },
    });
    expect(next).toBe(prev);
  });

  test("UPDATE_EVENT_JUDGES sets judges array when event exists", () => {
    const prev = {
      byId: { 1: { id: 1, judges: [{ id: "j1" }] } },
      allIds: [1],
    };

    const next = eventReducer(prev, {
      type: "UPDATE_EVENT_JUDGES",
      payload: { eventId: 1, judges: [{ id: "j2" }, { id: "j3" }] },
    });

    expect(next.byId[1].judges).toEqual([{ id: "j2" }, { id: "j3" }]);
  });

  test("DELETE_EVENT removes from byId and allIds, keeps competitionId", () => {
    const prev = {
      byId: { 1: { id: 1 }, 2: { id: 2 } },
      allIds: [1, 2],
      competitionId: "C1",
    };

    const next = eventReducer(prev, { type: "DELETE_EVENT", payload: 1 });

    expect(next.byId[1]).toBeUndefined();
    expect(next.byId[2]).toEqual({ id: 2 });
    expect(next.allIds).toEqual([2]);
    expect(next.competitionId).toBe("C1");
  });

  test("UPDATE_EVENT_RESULTS sets results when event exists", () => {
    const prev = { byId: { 7: { id: 7 } }, allIds: [7] };

    const next = eventReducer(prev, {
      type: "UPDATE_EVENT_RESULTS",
      payload: { eventId: 7, results: { total: 123 } },
    });

    expect(next.byId[7].results).toEqual({ total: 123 });
  });
});
