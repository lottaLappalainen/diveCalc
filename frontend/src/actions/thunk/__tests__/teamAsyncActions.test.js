import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../../../services/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.unstable_mockModule("../../../services/teamService", () => ({
  __esModule: true,
  listTeams: jest.fn(),
  createTeam: jest.fn(),
  updateTeam: jest.fn(),
  deleteTeam: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const teamService = await import("../../../services/teamService");

const {
  fetchTeamsAsync,
  createTeamAsync,
  updateTeamAsync,
  deleteTeamAsync,
} = await import("../teamAsyncActions");

await import("../../teamActions.jsx");
await import("../../notificationActions.jsx");

describe("teamAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const expectLoadingStart = (dispatch) => {
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SET_LOADING",
        payload: expect.objectContaining({ requestStatus: "loading" }),
      })
    );
  };

  const expectLoadingEnd = (dispatch) => {
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SET_LOADING",
        payload: expect.objectContaining({ requestStatus: "idle" }),
      })
    );
  };

  describe("fetchTeamsAsync", () => {
    test("calls listTeams(competitionId), dispatches SET_TEAMS + success notification + loading toggles", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C1" } },
      }));

      const teams = [{ id: 1 }, { id: 2 }];
      teamService.listTeams.mockResolvedValueOnce(teams);

      await fetchTeamsAsync()(dispatch, getState);

      expectLoadingStart(dispatch);

      expect(teamService.listTeams).toHaveBeenCalledWith("C1");

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_TEAMS",
          payload: teams,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.teamsLoaded",
            stateType: "success",
            requestStatus: "success",
          }),
        })
      );

      expectLoadingEnd(dispatch);
    });

    test("on failure dispatches error notification + loading toggles", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C1" } },
      }));

      teamService.listTeams.mockRejectedValueOnce(new Error("Load failed"));

      await fetchTeamsAsync()(dispatch, getState);

      expectLoadingStart(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Load failed",
            stateType: "error",
            requestStatus: "error",
          }),
        })
      );

      expectLoadingEnd(dispatch);
    });
  });

  describe("createTeamAsync", () => {
    test("throws when no competition selected, dispatches error notification + loading toggles", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: null },
      }));

      await expect(createTeamAsync({ name: "T" })(dispatch, getState)).rejects.toThrow(
        "No competition selected"
      );

      expectLoadingStart(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "No competition selected",
            stateType: "error",
            requestStatus: "error",
          }),
        })
      );

      expectLoadingEnd(dispatch);
    });

    test("calls createTeam with competitionId, dispatches ADD_TEAM + success notification, returns team", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C9" } },
      }));

      const teamData = { team_name: "My Team" };
      const createdTeam = { id: 123, team_name: "My Team" };

      teamService.createTeam.mockResolvedValueOnce({ team: createdTeam });

      const result = await createTeamAsync(teamData)(dispatch, getState);

      expectLoadingStart(dispatch);

      expect(teamService.createTeam).toHaveBeenCalledWith({
        ...teamData,
        competitionId: "C9",
      });

      // addTeam(...) -> ADD_TEAM with payload containing team fields + id
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "ADD_TEAM",
          payload: expect.objectContaining({
            id: 123,
            team_name: "My Team",
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.teamCreated",
            stateType: "success",
            requestStatus: "success",
          }),
        })
      );

      expectLoadingEnd(dispatch);
      expect(result).toEqual(createdTeam);
    });

    test("on failure dispatches error notification and rethrows + loading toggles", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C9" } },
      }));

      teamService.createTeam.mockRejectedValueOnce(new Error("Create failed"));

      await expect(createTeamAsync({})(dispatch, getState)).rejects.toThrow("Create failed");

      expectLoadingStart(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Create failed",
            stateType: "error",
            requestStatus: "error",
          }),
        })
      );

      expectLoadingEnd(dispatch);
    });
  });

  describe("updateTeamAsync", () => {
    test("dispatches UPDATE_TEAM + success notification, returns team", async () => {
      const dispatch = jest.fn();

      const updatedTeam = { id: 7, team_name: "Updated" };
      teamService.updateTeam.mockResolvedValueOnce({ team: updatedTeam });

      const result = await updateTeamAsync(7, { team_name: "Updated" })(dispatch);

      expectLoadingStart(dispatch);

      expect(teamService.updateTeam).toHaveBeenCalledWith(7, { team_name: "Updated" });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_TEAM",
          payload: expect.objectContaining({
            teamId: 7,
            updates: updatedTeam,
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.teamUpdated",
            stateType: "success",
            requestStatus: "success",
          }),
        })
      );

      expectLoadingEnd(dispatch);
      expect(result).toEqual(updatedTeam);
    });

    test("on failure dispatches error notification and rethrows + loading toggles", async () => {
      const dispatch = jest.fn();

      teamService.updateTeam.mockRejectedValueOnce(new Error("Update failed"));

      await expect(updateTeamAsync(1, {})(dispatch)).rejects.toThrow("Update failed");

      expectLoadingStart(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Update failed",
            stateType: "error",
            requestStatus: "error",
          }),
        })
      );

      expectLoadingEnd(dispatch);
    });
  });

  describe("deleteTeamAsync", () => {
    test("calls deleteTeam, dispatches DELETE_TEAM + success notification + loading toggles", async () => {
      const dispatch = jest.fn();

      teamService.deleteTeam.mockResolvedValueOnce({ ok: true });

      await deleteTeamAsync(9)(dispatch);

      expectLoadingStart(dispatch);

      expect(teamService.deleteTeam).toHaveBeenCalledWith(9);

      // deleteTeamAction(teamId) -> DELETE_TEAM payload is just the id
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "DELETE_TEAM",
          payload: 9,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.teamDeleted",
            stateType: "success",
            requestStatus: "success",
          }),
        })
      );

      expectLoadingEnd(dispatch);
    });

    test("on failure dispatches error notification and rethrows + loading toggles", async () => {
      const dispatch = jest.fn();

      teamService.deleteTeam.mockRejectedValueOnce(new Error("Delete failed"));

      await expect(deleteTeamAsync(9)(dispatch)).rejects.toThrow("Delete failed");

      expectLoadingStart(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Delete failed",
            stateType: "error",
            requestStatus: "error",
          }),
        })
      );

      expectLoadingEnd(dispatch);
    });
  });
});
