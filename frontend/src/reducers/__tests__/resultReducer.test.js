import { describe, test, expect, jest } from "@jest/globals";

jest.unstable_mockModule("../../services/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const { default: resultReducer } = await import("../resultReducer.jsx");

describe("resultReducer", () => {
  test("returns initial state on init", () => {
    expect(resultReducer(undefined, { type: "@@INIT" })).toEqual({
      eventResults: {},
      leaderboards: {},
      participantResults: {},
      competitionResults: {},
      teamStandings: {},
      eventStatistics: {},
      loading: false,
      error: null,
    });
  });

  test("SET_RESULTS sets eventResults[eventId] = results", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });

    const next = resultReducer(prev, {
      type: "SET_RESULTS",
      payload: { eventId: 10, results: [{ res_diver_id: 1 }] },
    });

    expect(next.eventResults[10]).toEqual([{ res_diver_id: 1 }]);
  });

  test("ADD_RESULT appends result to eventResults[eventId]", () => {
    const prev = {
      eventResults: { 10: [{ res_diver_id: 1, score: 50 }] },
      leaderboards: {},
      participantResults: {},
      competitionResults: {},
      teamStandings: {},
      eventStatistics: {},
      loading: false,
      error: null,
    };

    const next = resultReducer(prev, {
      type: "ADD_RESULT",
      payload: { eventId: 10, result: { res_diver_id: 2, score: 60 } },
    });

    expect(next.eventResults[10]).toEqual([
      { res_diver_id: 1, score: 50 },
      { res_diver_id: 2, score: 60 },
    ]);
  });

  test("UPDATE_RESULT merges matching res_diver_id using parseInt(diverId)", () => {
    const prev = {
      eventResults: {
        10: [
          { res_diver_id: 7, score: 10, note: "old" },
          { res_diver_id: 8, score: 20 },
        ],
      },
      leaderboards: {},
      participantResults: {},
      competitionResults: {},
      teamStandings: {},
      eventStatistics: {},
      loading: false,
      error: null,
    };

    const next = resultReducer(prev, {
      type: "UPDATE_RESULT",
      payload: { eventId: 10, diverId: "7", result: { score: 99 } },
    });

    expect(next.eventResults[10]).toEqual([
      { res_diver_id: 7, score: 99, note: "old" },
      { res_diver_id: 8, score: 20 },
    ]);
  });

  test("DELETE_RESULT removes matching res_diver_id using parseInt(diverId)", () => {
    const prev = {
      eventResults: {
        10: [{ res_diver_id: 7 }, { res_diver_id: 8 }],
      },
      leaderboards: {},
      participantResults: {},
      competitionResults: {},
      teamStandings: {},
      eventStatistics: {},
      loading: false,
      error: null,
    };

    const next = resultReducer(prev, {
      type: "DELETE_RESULT",
      payload: { eventId: 10, diverId: "8" },
    });

    expect(next.eventResults[10]).toEqual([{ res_diver_id: 7 }]);
  });

  test("SET_LEADERBOARD sets leaderboards[eventId]", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });

    const next = resultReducer(prev, {
      type: "SET_LEADERBOARD",
      payload: { eventId: 5, leaderboard: [{ id: 1 }] },
    });

    expect(next.leaderboards[5]).toEqual([{ id: 1 }]);
  });

  test("SET_PARTICIPANT_RESULTS sets participantResults[participantId]", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });

    const next = resultReducer(prev, {
      type: "SET_PARTICIPANT_RESULTS",
      payload: { participantId: 99, results: [{ a: 1 }] },
    });

    expect(next.participantResults[99]).toEqual([{ a: 1 }]);
  });

  test("SET_COMPETITION_RESULTS sets competitionResults[competitionId]", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });

    const next = resultReducer(prev, {
      type: "SET_COMPETITION_RESULTS",
      payload: { competitionId: "C1", results: [{ x: 1 }] },
    });

    expect(next.competitionResults["C1"]).toEqual([{ x: 1 }]);
  });

  test("SET_TEAM_STANDINGS sets teamStandings[competitionId]", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });

    const next = resultReducer(prev, {
      type: "SET_TEAM_STANDINGS",
      payload: { competitionId: "C1", standings: [{ team: "A" }] },
    });

    expect(next.teamStandings["C1"]).toEqual([{ team: "A" }]);
  });

  test("SET_EVENT_STATISTICS sets eventStatistics[eventId]", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });

    const next = resultReducer(prev, {
      type: "SET_EVENT_STATISTICS",
      payload: { eventId: 123, statistics: { mean: 5 } },
    });

    expect(next.eventStatistics[123]).toEqual({ mean: 5 });
  });

  test("SET_RESULTS_LOADING sets loading", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });
    const next = resultReducer(prev, { type: "SET_RESULTS_LOADING", payload: true });
    expect(next.loading).toBe(true);
  });

  test("SET_RESULTS_ERROR sets error", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });
    const next = resultReducer(prev, { type: "SET_RESULTS_ERROR", payload: "boom" });
    expect(next.error).toBe("boom");
  });

  test("CLEAR_RESULTS resets to initial state", () => {
    const prev = {
      eventResults: { 1: [{ a: 1 }] },
      leaderboards: { 1: [{ b: 2 }] },
      participantResults: { 9: [{ c: 3 }] },
      competitionResults: { C1: [{ d: 4 }] },
      teamStandings: { C1: [{ e: 5 }] },
      eventStatistics: { 1: { f: 6 } },
      loading: true,
      error: "x",
    };

    const next = resultReducer(prev, { type: "CLEAR_RESULTS" });

    expect(next).toEqual({
      eventResults: {},
      leaderboards: {},
      participantResults: {},
      competitionResults: {},
      teamStandings: {},
      eventStatistics: {},
      loading: false,
      error: null,
    });
  });

  test("unknown action returns same state reference", () => {
    const prev = resultReducer(undefined, { type: "@@INIT" });
    const next = resultReducer(prev, { type: "UNKNOWN" });
    expect(next).toBe(prev);
  });
});
