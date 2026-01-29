import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../../utils/id", () => ({
  __esModule: true,
  makeId: jest.fn(() => "judge_123"),
}));

const { makeId } = await import("../../utils/id");
const actions = await import("../judgeActions.jsx");

describe("judgeActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("setJudges returns SET_JUDGES with payload (default [])", () => {
    expect(actions.setJudges()).toEqual({
      type: actions.SET_JUDGES,
      payload: [],
    });

    const judges = [{ id: "j1" }];
    expect(actions.setJudges(judges)).toEqual({
      type: actions.SET_JUDGES,
      payload: judges,
    });
  });

  test("addJudge uses makeId('judge_') when id missing and merges competitionId", () => {
    const action = actions.addJudge({ name: "A" }, "C1");

    expect(makeId).toHaveBeenCalledWith("judge_");
    expect(action).toEqual({
      type: actions.ADD_JUDGE,
      payload: { name: "A", id: "judge_123", competitionId: "C1" },
    });
  });

  test("addJudge uses existing id when provided", () => {
    const action = actions.addJudge({ id: "j9", name: "B" }, "C2");

    expect(makeId).not.toHaveBeenCalled();
    expect(action).toEqual({
      type: actions.ADD_JUDGE,
      payload: { id: "j9", name: "B", competitionId: "C2" },
    });
  });

  test("updateJudge / deleteJudge return correct actions", () => {
    expect(actions.updateJudge("j1", { seat: 2 })).toEqual({
      type: actions.UPDATE_JUDGE,
      payload: { judgeId: "j1", updates: { seat: 2 } },
    });

    expect(actions.deleteJudge("j1")).toEqual({
      type: actions.DELETE_JUDGE,
      payload: "j1",
    });
  });

  test("addJudgeToEvent / updateEventJudges / clearJudges return correct actions", () => {
    expect(actions.addJudgeToEvent(10, { id: "j1" })).toEqual({
      type: actions.ADD_JUDGE_TO_EVENT,
      payload: { eventId: 10, judge: { id: "j1" } },
    });

    expect(actions.updateEventJudges(10, [{ id: "j1" }])).toEqual({
      type: actions.UPDATE_EVENT_JUDGES,
      payload: { eventId: 10, judges: [{ id: "j1" }] },
    });

    expect(actions.clearJudges()).toEqual({ type: actions.CLEAR_JUDGES });
  });
});
