import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../../utils/id", () => ({
  __esModule: true,
  makeId: jest.fn(() => "team_123"),
}));

const { makeId } = await import("../../utils/id");
const actions = await import("../teamActions.jsx");

describe("teamActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("setTeams returns SET_TEAMS with payload", () => {
    const teams = [{ id: 1 }, { id: 2 }];
    expect(actions.setTeams(teams)).toEqual({
      type: actions.SET_TEAMS,
      payload: teams,
    });
  });

  test("addTeam uses makeId('team_') when id missing and merges competitionId", () => {
    const action = actions.addTeam({ team_name: "A" }, "C1");

    expect(makeId).toHaveBeenCalledWith("team_");

    expect(action).toEqual({
      type: actions.ADD_TEAM,
      payload: { team_name: "A", id: "team_123", competitionId: "C1" },
    });
  });

  test("addTeam uses existing id when provided", () => {
    const action = actions.addTeam({ id: "t9", team_name: "B" }, "C2");

    expect(makeId).not.toHaveBeenCalled();

    expect(action).toEqual({
      type: actions.ADD_TEAM,
      payload: { id: "t9", team_name: "B", competitionId: "C2" },
    });
  });

  test("updateTeam returns UPDATE_TEAM with teamId and updates", () => {
    expect(actions.updateTeam(7, { team_name: "X" })).toEqual({
      type: actions.UPDATE_TEAM,
      payload: { teamId: 7, updates: { team_name: "X" } },
    });
  });

  test("deleteTeam returns DELETE_TEAM with payload teamId", () => {
    expect(actions.deleteTeam(9)).toEqual({
      type: actions.DELETE_TEAM,
      payload: 9,
    });
  });

  test("clearTeams returns CLEAR_TEAMS", () => {
    expect(actions.clearTeams()).toEqual({ type: actions.CLEAR_TEAMS });
  });
});
