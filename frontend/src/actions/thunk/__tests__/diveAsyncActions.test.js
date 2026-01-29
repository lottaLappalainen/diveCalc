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

jest.unstable_mockModule("../../../services/diveService", () => ({
  __esModule: true,
  fetchDivesForDiver: jest.fn(),
  saveDivesForDiver: jest.fn(),
  deleteDivesForDiver: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const diveService = await import("../../../services/diveService");
const {
  loadDivesForDiverAsync,
  saveDivesForDiverAsync,
  deleteDivesForDiverAsync,
} = await import("../../thunk/diveAsyncActions");

// optional, but keeps parity with your competition test style
await import("../../diveActions");

describe("diveAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("loadDivesForDiverAsync", () => {
    test("dispatches SET_DIVER_DIVES and success notification", async () => {
      const dispatch = jest.fn();
      const eventId = 10;
      const participantId = 20;

      const dives = [
        { id: 1, diveNumber: 1, diveCode: "101A", diveHeight: "3m" },
        { id: 2, diveNumber: 2, diveCode: "201A", diveHeight: "3m" },
      ];

      diveService.fetchDivesForDiver.mockResolvedValueOnce(dives);

      await loadDivesForDiverAsync(eventId, participantId)(dispatch);

      expect(diveService.fetchDivesForDiver).toHaveBeenCalledWith(eventId, participantId);

      // SET_DIVER_DIVES includes { key: `${eventId}:${participantId}`, eventId, participantId, dives }
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_DIVER_DIVES",
          payload: expect.objectContaining({
            key: `${eventId}:${participantId}`,
            eventId,
            participantId,
            dives,
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedDives",
            stateType: "success",
          }),
        })
      );
    });

    test("dispatches failedFetchDives notification on failure (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      diveService.fetchDivesForDiver.mockRejectedValueOnce(new Error("Boom"));

      await loadDivesForDiverAsync(1, 2)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedFetchDives",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("saveDivesForDiverAsync", () => {
    test("dispatches SET_DIVER_DIVES and returns saved dives", async () => {
      const dispatch = jest.fn();
      const eventId = 11;
      const participantId = 22;

      const inputDives = [
        { diveNumber: 1, diveCode: "101A", diveHeight: "3m", diveDifficulty: 1.6 },
      ];

      const savedDives = [
        { id: 99, diveNumber: 1, diveCode: "101A", diveHeight: "3m", diveDifficulty: 1.6 },
      ];

      diveService.saveDivesForDiver.mockResolvedValueOnce(savedDives);

      const result = await saveDivesForDiverAsync(eventId, participantId, inputDives)(dispatch);

      expect(diveService.saveDivesForDiver).toHaveBeenCalledWith(eventId, participantId, inputDives);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_DIVER_DIVES",
          payload: expect.objectContaining({
            key: `${eventId}:${participantId}`,
            eventId,
            participantId,
            dives: savedDives,
          }),
        })
      );

      expect(result).toEqual(savedDives);
    });

    test("dispatches failedSaveDives notification and rethrows on failure (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      const err = new Error("Save failed");
      diveService.saveDivesForDiver.mockRejectedValueOnce(err);

      await expect(
        saveDivesForDiverAsync(1, 2, [{ diveNumber: 1 }])(dispatch)
      ).rejects.toThrow("Save failed");

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedSaveDives",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("deleteDivesForDiverAsync", () => {
    test("dispatches CLEAR_DIVER_DIVES and success notification", async () => {
      const dispatch = jest.fn();
      const eventId = 55;
      const participantId = 66;

      diveService.deleteDivesForDiver.mockResolvedValueOnce();

      await deleteDivesForDiverAsync(eventId, participantId)(dispatch);

      expect(diveService.deleteDivesForDiver).toHaveBeenCalledWith(eventId, participantId);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "CLEAR_DIVER_DIVES",
          payload: expect.objectContaining({
            key: `${eventId}:${participantId}`,
            eventId,
            participantId,
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.deletedDives",
            stateType: "success",
          }),
        })
      );
    });

    test("dispatches failedDeleteDives notification on failure (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      diveService.deleteDivesForDiver.mockRejectedValueOnce(new Error("Delete failed"));

      await deleteDivesForDiverAsync(1, 2)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedDeleteDives",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });
});
