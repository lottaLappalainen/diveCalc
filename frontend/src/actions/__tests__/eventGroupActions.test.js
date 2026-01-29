import { describe, test, expect, jest, beforeEach, afterEach } from "@jest/globals";

jest.unstable_mockModule("../../utils/id", () => ({
  __esModule: true,
  makeId: jest.fn(() => "group_123"),
}));

const { makeId } = await import("../../utils/id");
const actions = await import("../eventGroupActions.jsx");

describe("eventGroupActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2020-01-01T00:00:00.000Z"));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("setEventGroups returns SET_EVENT_GROUPS with payload (default [])", () => {
    expect(actions.setEventGroups()).toEqual({
      type: actions.SET_EVENT_GROUPS,
      payload: [],
    });

    const groups = [{ id: "g1" }];
    expect(actions.setEventGroups(groups)).toEqual({
      type: actions.SET_EVENT_GROUPS,
      payload: groups,
    });
  });

  test("clearEventGroups returns CLEAR_EVENT_GROUPS", () => {
    expect(actions.clearEventGroups()).toEqual({ type: actions.CLEAR_EVENT_GROUPS });
  });

  test("addGroup uses makeId('group_') when id missing, trims name, sets defaults, copies eventIds, adds createdAt", () => {
    const action = actions.addGroup(
      { name: "  My Group  ", eventIds: [1, 2] },
      "C1"
    );

    expect(makeId).toHaveBeenCalledWith("group_");

    expect(action).toEqual({
      type: actions.ADD_GROUP,
      payload: {
        id: "group_123",
        name: "My Group",
        competitionId: "C1",
        eventIds: [1, 2],
        createdAt: "2020-01-01T00:00:00.000Z",
      },
    });

    // ensure copied (not same reference)
    expect(action.payload.eventIds).not.toBe([1, 2]);
  });

  test("addGroup uses existing id when provided and defaults name/eventIds", () => {
    const action = actions.addGroup({ id: "g9" }, "C9");

    expect(makeId).not.toHaveBeenCalled();

    expect(action.type).toBe(actions.ADD_GROUP);
    expect(action.payload).toEqual({
      id: "g9",
      name: "New Group",
      competitionId: "C9",
      eventIds: [],
      createdAt: "2020-01-01T00:00:00.000Z",
    });
  });

  test("updateGroup / deleteGroup / addEventToGroup / removeEventFromGroup return correct actions", () => {
    expect(actions.updateGroup("g1", { name: "X" })).toEqual({
      type: actions.UPDATE_GROUP,
      payload: { groupId: "g1", updates: { name: "X" } },
    });

    expect(actions.deleteGroup("g1")).toEqual({
      type: actions.DELETE_GROUP,
      payload: "g1",
    });

    expect(actions.addEventToGroup("g1", 10)).toEqual({
      type: actions.ADD_EVENT_TO_GROUP,
      payload: { groupId: "g1", eventId: 10 },
    });

    expect(actions.removeEventFromGroup("g1", 10)).toEqual({
      type: actions.REMOVE_EVENT_FROM_GROUP,
      payload: { groupId: "g1", eventId: 10 },
    });
  });
});
