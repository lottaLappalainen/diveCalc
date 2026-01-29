import { describe, test, expect } from "@jest/globals";

const { default: participantReducer } = await import("../participantReducer.jsx");

describe("participantReducer", () => {
  test("returns initial state on init", () => {
    expect(participantReducer(undefined, { type: "@@INIT" })).toEqual({
      participants: [],
    });
  });

  test("SET_CURRENT_COMPETITION with falsy payload clears participants", () => {
    const prev = { participants: [{ id: 1 }] };

    const next = participantReducer(prev, {
      type: "SET_CURRENT_COMPETITION",
      payload: null,
    });

    expect(next).toEqual({ participants: [] });
  });

  test("SET_CURRENT_COMPETITION with truthy payload keeps existing participants", () => {
    const prev = { participants: [{ id: 1 }] };

    const next = participantReducer(prev, {
      type: "SET_CURRENT_COMPETITION",
      payload: { id: "C1" },
    });

    expect(next).toBe(prev);
  });

  test("DELETE_COMPETITION clears participants", () => {
    const prev = { participants: [{ id: 1 }] };
    const next = participantReducer(prev, { type: "DELETE_COMPETITION" });
    expect(next).toEqual({ participants: [] });
  });

  test("CLEAR_PARTICIPANTS clears participants", () => {
    const prev = { participants: [{ id: 1 }] };
    const next = participantReducer(prev, { type: "CLEAR_PARTICIPANTS" });
    expect(next).toEqual({ participants: [] });
  });

  test("SET_PARTICIPANTS sets array or [] if payload not array", () => {
    expect(
      participantReducer({ participants: [] }, { type: "SET_PARTICIPANTS", payload: [{ id: 1 }] })
    ).toEqual({ participants: [{ id: 1 }] });

    expect(
      participantReducer({ participants: [{ id: 9 }] }, { type: "SET_PARTICIPANTS", payload: null })
    ).toEqual({ participants: [] });
  });

  test("ADD_PARTICIPANT appends", () => {
    const prev = { participants: [{ id: 1 }] };
    const next = participantReducer(prev, { type: "ADD_PARTICIPANT", payload: { id: 2 } });

    expect(next.participants).toEqual([{ id: 1 }, { id: 2 }]);
  });

  test("UPDATE_PARTICIPANT merges updates by participantId", () => {
    const prev = { participants: [{ id: 1, name: "A" }, { id: 2, name: "B" }] };

    const next = participantReducer(prev, {
      type: "UPDATE_PARTICIPANT",
      payload: { participantId: 2, updates: { name: "B2", age: 12 } },
    });

    expect(next.participants).toEqual([
      { id: 1, name: "A" },
      { id: 2, name: "B2", age: 12 },
    ]);
  });

  test("DELETE_PARTICIPANT removes by id", () => {
    const prev = { participants: [{ id: 1 }, { id: 2 }] };
    const next = participantReducer(prev, { type: "DELETE_PARTICIPANT", payload: 1 });

    expect(next.participants).toEqual([{ id: 2 }]);
  });

  test("LOAD_PARTICIPANTS_FROM_FILE uses payload.participants if array", () => {
    const prev = { participants: [{ id: 0 }] };

    const next = participantReducer(prev, {
      type: "LOAD_PARTICIPANTS_FROM_FILE",
      payload: { participants: [{ id: 1 }, { id: 2 }], competitionId: "C1" },
    });

    expect(next.participants).toEqual([{ id: 1 }, { id: 2 }]);
  });

  test("LOAD_PARTICIPANTS_FROM_FILE also accepts payload as array directly", () => {
    const prev = { participants: [{ id: 0 }] };

    const next = participantReducer(prev, {
      type: "LOAD_PARTICIPANTS_FROM_FILE",
      payload: [{ id: 3 }],
    });

    expect(next.participants).toEqual([{ id: 3 }]);
  });

  test("unknown action returns same state reference", () => {
    const prev = { participants: [{ id: 1 }] };
    const next = participantReducer(prev, { type: "UNKNOWN" });
    expect(next).toBe(prev);
  });
});
