import { describe, test, expect } from "@jest/globals";

const { default: notificationReducer } = await import("../notificationReducer.jsx");

describe("notificationReducer", () => {
  test("returns initial state on init", () => {
    expect(notificationReducer(undefined, { type: "@@INIT" })).toEqual({
      message: "",
      stateType: "",
      requestStatus: "idle",
    });
  });

  test("SET_NOTIFICATION sets message/stateType and defaults requestStatus to 'idle' if missing", () => {
    const next = notificationReducer(undefined, {
      type: "SET_NOTIFICATION",
      payload: { message: "hello", stateType: "success" },
    });

    expect(next).toEqual({
      message: "hello",
      stateType: "success",
      requestStatus: "idle",
    });
  });

  test("SET_NOTIFICATION respects provided requestStatus", () => {
    const next = notificationReducer(undefined, {
      type: "SET_NOTIFICATION",
      payload: { message: "x", stateType: "error", requestStatus: "error" },
    });

    expect(next.requestStatus).toBe("error");
  });

  test("SET_LOADING sets loading fields and requestStatus from payload", () => {
    const next = notificationReducer(undefined, {
      type: "SET_LOADING",
      payload: { message: "Loading...", stateType: "info", requestStatus: "loading" },
    });

    expect(next).toEqual({
      message: "Loading...",
      stateType: "info",
      requestStatus: "loading",
    });
  });

  test("CLEAR_NOTIFICATION resets to initial", () => {
    const prev = {
      message: "oops",
      stateType: "error",
      requestStatus: "error",
    };

    const next = notificationReducer(prev, { type: "CLEAR_NOTIFICATION" });

    expect(next).toEqual({
      message: "",
      stateType: "",
      requestStatus: "idle",
    });
  });

  test("unknown action returns same state reference", () => {
    const prev = { message: "a", stateType: "b", requestStatus: "idle" };
    const next = notificationReducer(prev, { type: "UNKNOWN" });
    expect(next).toBe(prev);
  });
});
