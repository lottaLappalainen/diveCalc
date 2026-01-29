import { describe, test, expect } from "@jest/globals";

const actions = await import("../notificationActions.jsx");

describe("notificationActions", () => {
  test("setNotification applies defaults and returns SET_NOTIFICATION", () => {
    expect(actions.setNotification({})).toEqual({
      type: actions.SET_NOTIFICATION,
      payload: { message: "", stateType: "", requestStatus: "idle" },
    });

    expect(
      actions.setNotification({
        message: "m",
        stateType: "success",
        requestStatus: "success",
      })
    ).toEqual({
      type: actions.SET_NOTIFICATION,
      payload: { message: "m", stateType: "success", requestStatus: "success" },
    });
  });

  test("clearNotification returns CLEAR_NOTIFICATION", () => {
    expect(actions.clearNotification()).toEqual({ type: actions.CLEAR_NOTIFICATION });
  });

  test("setLoading(true) returns loading payload", () => {
    expect(actions.setLoading(true, "Loading teams...")).toEqual({
      type: actions.SET_LOADING,
      payload: {
        requestStatus: "loading",
        message: "Loading teams...",
        stateType: "info",
      },
    });
  });

  test("setLoading(false) returns idle payload", () => {
    expect(actions.setLoading(false)).toEqual({
      type: actions.SET_LOADING,
      payload: {
        requestStatus: "idle",
        message: "",
        stateType: "",
      },
    });
  });
});
