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

jest.unstable_mockModule("../../../services/competitionService", () => ({
  __esModule: true,
  listCompetitions: jest.fn(),
  createCompetition: jest.fn(),
  updateCompetition: jest.fn(),
  deleteCompetition: jest.fn(),
  getCompetitionById: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const competitionService = await import("../../../services/competitionService");
const {
  createCompetitionAsync,
  updateCompetitionAsync,
  deleteCompetitionAsync,
  listCompetitionsAsync,
} = await import("../../thunk/competitionAsyncActions");

await import("../../competitionActions");

describe("competitionAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createCompetitionAsync", () => {
    test("dispatches CREATE_COMPETITION and success notification", async () => {
      const dispatch = jest.fn();

      const formData = { name: "Test competition" };
      const apiResponse = { id: 1, createdAt: "now" };

      competitionService.createCompetition.mockResolvedValueOnce(apiResponse);

      await createCompetitionAsync(formData)(dispatch);

      expect(competitionService.createCompetition).toHaveBeenCalledWith(formData);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "CREATE_COMPETITION",
          payload: expect.objectContaining({
            id: 1,
            name: "Test competition",
            createdAt: "now",
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.competitionCreated",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("dispatches backend error message on failure (and silences console.error)", async () => {
      const dispatch = jest.fn();

      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      competitionService.createCompetition.mockRejectedValueOnce({
        response: { data: { error: "Creation failed" } },
      });

      await createCompetitionAsync({})(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Creation failed",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("updateCompetitionAsync", () => {
    test("dispatches MODIFY_COMPETITION on success", async () => {
      const dispatch = jest.fn();

      competitionService.updateCompetition.mockResolvedValueOnce({ id: 5 });

      await updateCompetitionAsync(5, { name: "Updated" })(dispatch);

      expect(competitionService.updateCompetition).toHaveBeenCalledWith(5, { name: "Updated" });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "MODIFY_COMPETITION",
          payload: expect.objectContaining({
            id: 5,
            name: "Updated",
          }),
        })
      );
    });
  });

  describe("deleteCompetitionAsync", () => {
    test("dispatches CLEAR_* actions first, then DELETE_COMPETITION, then success notification", async () => {
      const dispatch = jest.fn();

      competitionService.deleteCompetition.mockResolvedValueOnce();

      await deleteCompetitionAsync(9)(dispatch);

      expect(competitionService.deleteCompetition).toHaveBeenCalledWith(9);

      const types = dispatch.mock.calls.map((c) => c?.[0]?.type);

      expect(types).toEqual(
        expect.arrayContaining([
          "CLEAR_EVENTS",
          "CLEAR_JUDGES",
          "CLEAR_PARTICIPANTS",
          "CLEAR_TEAMS",
          "DELETE_COMPETITION",
          "SET_NOTIFICATION",
        ])
      );

      expect(dispatch.mock.calls).toContainEqual([
        expect.objectContaining({
          type: "DELETE_COMPETITION",
          payload: { competitionId: 9 },
        }),
      ]);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.competitionDeleted",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("listCompetitionsAsync", () => {
    test("dispatches SET_COMPETITIONS on success", async () => {
      const dispatch = jest.fn();
      const competitions = [{ id: 1 }, { id: 2 }];

      competitionService.listCompetitions.mockResolvedValueOnce(competitions);

      await listCompetitionsAsync()(dispatch);

      expect(competitionService.listCompetitions).toHaveBeenCalled();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_COMPETITIONS",
          payload: competitions,
        })
      );
    });
  });
});
