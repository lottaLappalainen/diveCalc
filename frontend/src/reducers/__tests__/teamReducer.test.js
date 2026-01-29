import { describe, test, expect } from "@jest/globals";

const { default: teamReducer } = await import("../teamReducer.jsx");

describe("teamReducer", () => {
  test("returns initial state on init", () => {
    expect(teamReducer(undefined, { type: "@@INIT" })).toEqual({ teams: [] });
  });

  test("SET_CURRENT_COMPETITION clears teams", () => {
    const prev = { teams: [{ id: 1 }] };
    const next = teamReducer(prev, { type: "SET_CURRENT_COMPETITION", payload: { id: "C1" } });
    expect(next).toEqual({ teams: [] });
  });

  test("DELETE_COMPETITION clears teams", () => {
    const prev = { teams: [{ id: 1 }] };
    const next = teamReducer(prev, { type: "DELETE_COMPETITION", payload: { competitionId: "C1" } });
    expect(next).toEqual({ teams: [] });
  });

  test("CLEAR_EVENTS clears teams", () => {
    const prev = { teams: [{ id: 1 }] };
    const next = teamReducer(prev, { type: "CLEAR_EVENTS" });
    expect(next).toEqual({ teams: [] });
  });

  test("SET_TEAMS sets teams payload as-is", () => {
    const next = teamReducer({ teams: [] }, { type: "SET_TEAMS", payload: [{ id: 1 }, { id: 2 }] });
    expect(next).toEqual({ teams: [{ id: 1 }, { id: 2 }] });
  });

  test("ADD_TEAM appends", () => {
    const prev = { teams: [{ id: 1 }] };
    const next = teamReducer(prev, { type: "ADD_TEAM", payload: { id: 2, name: "T2" } });
    expect(next.teams).toEqual([{ id: 1 }, { id: 2, name: "T2" }]);
  });

  test("UPDATE_TEAM merges updates by teamId", () => {
    const prev = { teams: [{ id: 1, name: "A" }, { id: 2, name: "B" }] };

    const next = teamReducer(prev, {
      type: "UPDATE_TEAM",
      payload: { teamId: 2, updates: { name: "B2", country: "FI" } },
    });

    expect(next.teams).toEqual([{ id: 1, name: "A" }, { id: 2, name: "B2", country: "FI" }]);
  });

  test("DELETE_TEAM removes by id", () => {
    const prev = { teams: [{ id: 1 }, { id: 2 }] };
    const next = teamReducer(prev, { type: "DELETE_TEAM", payload: 1 });
    expect(next.teams).toEqual([{ id: 2 }]);
  });

  test("unknown action returns same state reference", () => {
    const prev = { teams: [{ id: 1 }] };
    const next = teamReducer(prev, { type: "UNKNOWN" });
    expect(next).toBe(prev);
  });
});
