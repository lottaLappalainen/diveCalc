import { describe, test, expect } from "@jest/globals";

const { default: judgeReducer } = await import("../judgeReducer.jsx");

describe("judgeReducer", () => {
  test("returns initial state on init", () => {
    expect(judgeReducer(undefined, { type: "@@INIT" })).toEqual({ judges: [] });
  });

  test("SET_CURRENT_COMPETITION clears judges", () => {
    const prev = { judges: [{ id: 1 }] };
    const next = judgeReducer(prev, { type: "SET_CURRENT_COMPETITION", payload: { id: "C1" } });
    expect(next).toEqual({ judges: [] });
  });

  test("DELETE_COMPETITION clears judges", () => {
    const prev = { judges: [{ id: 1 }] };
    const next = judgeReducer(prev, { type: "DELETE_COMPETITION", payload: { competitionId: "C1" } });
    expect(next).toEqual({ judges: [] });
  });

  test("CLEAR_JUDGES clears judges", () => {
    const prev = { judges: [{ id: 1 }] };
    const next = judgeReducer(prev, { type: "CLEAR_JUDGES" });
    expect(next).toEqual({ judges: [] });
  });

  test("SET_JUDGES sets array, or [] if payload not array", () => {
    expect(judgeReducer({ judges: [] }, { type: "SET_JUDGES", payload: [{ id: 1 }] })).toEqual({
      judges: [{ id: 1 }],
    });

    expect(judgeReducer({ judges: [{ id: 9 }] }, { type: "SET_JUDGES", payload: null })).toEqual({
      judges: [],
    });
  });

  test("ADD_JUDGE appends", () => {
    const prev = { judges: [{ id: 1 }] };
    const next = judgeReducer(prev, { type: "ADD_JUDGE", payload: { id: 2 } });
    expect(next.judges).toEqual([{ id: 1 }, { id: 2 }]);
  });

  test("UPDATE_JUDGE merges updates for matching judgeId", () => {
    const prev = { judges: [{ id: 1, name: "A" }, { id: 2, name: "B" }] };

    const next = judgeReducer(prev, {
      type: "UPDATE_JUDGE",
      payload: { judgeId: 2, updates: { name: "B2", seat: 5 } },
    });

    expect(next.judges).toEqual([{ id: 1, name: "A" }, { id: 2, name: "B2", seat: 5 }]);
  });

  test("DELETE_JUDGE removes by id", () => {
    const prev = { judges: [{ id: 1 }, { id: 2 }] };
    const next = judgeReducer(prev, { type: "DELETE_JUDGE", payload: 1 });
    expect(next.judges).toEqual([{ id: 2 }]);
  });

  test("ADD_JUDGE_TO_EVENT adds eventId to existing judge.events (unique)", () => {
    const prev = { judges: [{ id: "j1", events: [10] }] };

    const next = judgeReducer(prev, {
      type: "ADD_JUDGE_TO_EVENT",
      payload: { eventId: 11, judge: { id: "j1" } },
    });

    expect(next.judges[0].events).toEqual([10, 11]);

    const again = judgeReducer(next, {
      type: "ADD_JUDGE_TO_EVENT",
      payload: { eventId: 11, judge: { id: "j1" } },
    });

    const count11 = again.judges[0].events.filter((x) => x === 11).length;
    expect(count11).toBe(1);
  });

  test("ADD_JUDGE_TO_EVENT adds judge if missing and ensures events contains eventId (unique)", () => {
    const prev = { judges: [] };

    const next = judgeReducer(prev, {
      type: "ADD_JUDGE_TO_EVENT",
      payload: { eventId: 99, judge: { id: "j2", name: "New", events: [99, 100] } },
    });

    expect(next.judges).toHaveLength(1);
    expect(next.judges[0].id).toBe("j2");
    expect(next.judges[0].events).toEqual([99, 100]); // already unique in input

    const again = judgeReducer(next, {
      type: "ADD_JUDGE_TO_EVENT",
      payload: { eventId: 99, judge: { id: "j2", name: "New" } },
    });

    const count99 = again.judges[0].events.filter((x) => x === 99).length;
    expect(count99).toBe(1);
  });
});
