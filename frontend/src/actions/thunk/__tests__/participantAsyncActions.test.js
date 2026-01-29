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

jest.unstable_mockModule("../../../services/participantService", () => ({
  __esModule: true,
  listParticipants: jest.fn(),
  getParticipant: jest.fn(),
  createParticipant: jest.fn(),
  updateParticipantApi: jest.fn(),
  deleteParticipantApi: jest.fn(),
  importParticipants: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const participantService = await import("../../../services/participantService");
const {
  fetchParticipantsAsync,
  fetchParticipantAsync,
  createParticipantAsync,
  updateParticipantAsync,
  deleteParticipantAsync,
  importParticipantsAsync,
} = await import("../participantAsyncActions");

// parity with your current approach
await import("../../participantActions.jsx");
await import("../../notificationActions.jsx");

describe("participantAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("fetchParticipantsAsync", () => {
    test("adds competitionId from state, dispatches SET_PARTICIPANTS + success notification", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C1" } },
      }));

      const params = { page: 1 };
      const items = [{ id: 1 }, { id: 2 }];
      participantService.listParticipants.mockResolvedValueOnce(items);

      await fetchParticipantsAsync(params)(dispatch, getState);

      expect(participantService.listParticipants).toHaveBeenCalledWith({
        ...params,
        competitionId: "C1",
      });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_PARTICIPANTS",
          payload: items,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedParticipants",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedFetchParticipants notification", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C1" } },
      }));

      participantService.listParticipants.mockRejectedValueOnce(new Error("boom"));

      await fetchParticipantsAsync({})(dispatch, getState);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedFetchParticipants",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("fetchParticipantAsync", () => {
    test("returns existing participant from state, does NOT call service, dispatches success notification", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        participants: {
          participants: [{ id: 5, name: "Sang" }],
        },
      }));

      const result = await fetchParticipantAsync(5)(dispatch, getState);

      expect(participantService.getParticipant).not.toHaveBeenCalled();
      expect(result).toEqual({ id: 5, name: "Sang" });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedParticipant",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("when not in state: calls getParticipant, dispatches ADD_PARTICIPANT + success notification, returns item", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        participants: { participants: [{ id: 1, name: "Other" }] },
      }));

      const item = { id: 7, name: "New Diver" };
      participantService.getParticipant.mockResolvedValueOnce(item);

      const result = await fetchParticipantAsync(7)(dispatch, getState);

      expect(participantService.getParticipant).toHaveBeenCalledWith(7);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "ADD_PARTICIPANT",
          payload: expect.objectContaining({
            id: 7,
            name: "New Diver",
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedParticipant",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );

      expect(result).toEqual(item);
    });

    test("on failure dispatches failedFetchParticipant notification", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        participants: { participants: [] },
      }));

      participantService.getParticipant.mockRejectedValueOnce(new Error("no"));

      const result = await fetchParticipantAsync(123)(dispatch, getState);

      expect(result).toBeUndefined();
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedFetchParticipant",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("createParticipantAsync", () => {
    test("adds competitionId from state, dispatches ADD_PARTICIPANT + success notification, returns created", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C9" } },
      }));

      const data = { name: "Diver A" };
      const created = { id: 50, name: "Diver A" };
      participantService.createParticipant.mockResolvedValueOnce(created);

      const result = await createParticipantAsync(data)(dispatch, getState);

      expect(participantService.createParticipant).toHaveBeenCalledWith({
        ...data,
        competitionId: "C9",
      });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "ADD_PARTICIPANT",
          payload: expect.objectContaining({
            id: 50,
            name: "Diver A",
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "participants.added",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );

      expect(result).toEqual(created);
    });

    test("on failure dispatches failedCreateParticipant notification", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C9" } },
      }));

      participantService.createParticipant.mockRejectedValueOnce(new Error("no"));

      const result = await createParticipantAsync({})(dispatch, getState);

      expect(result).toBeUndefined();
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedCreateParticipant",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("updateParticipantAsync", () => {
    test("dispatches UPDATE_PARTICIPANT + success notification, returns updated", async () => {
      const dispatch = jest.fn();

      const updated = { id: 7, name: "Updated" };
      participantService.updateParticipantApi.mockResolvedValueOnce(updated);

      const result = await updateParticipantAsync(7, { name: "Updated" })(dispatch);

      expect(participantService.updateParticipantApi).toHaveBeenCalledWith(7, { name: "Updated" });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_PARTICIPANT",
          payload: expect.objectContaining({
            participantId: 7,
            updates: updated,
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "participants.updated",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );

      expect(result).toEqual(updated);
    });

    test("on failure dispatches failedUpdateParticipant notification", async () => {
      const dispatch = jest.fn();
      participantService.updateParticipantApi.mockRejectedValueOnce(new Error("no"));

      const result = await updateParticipantAsync(1, { name: "x" })(dispatch);

      expect(result).toBeUndefined();
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedUpdateParticipant",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("deleteParticipantAsync", () => {
    test("dispatches DELETE_PARTICIPANT + success notification", async () => {
      const dispatch = jest.fn();
      participantService.deleteParticipantApi.mockResolvedValueOnce();

      await deleteParticipantAsync(9)(dispatch);

      expect(participantService.deleteParticipantApi).toHaveBeenCalledWith(9);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "DELETE_PARTICIPANT",
          payload: 9,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "participants.deleted",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedDeleteParticipant notification", async () => {
      const dispatch = jest.fn();
      participantService.deleteParticipantApi.mockRejectedValueOnce(new Error("no"));

      await deleteParticipantAsync(9)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedDeleteParticipant",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("importParticipantsAsync", () => {
    test("adds competitionId to each row, dispatches SET_PARTICIPANTS + success notification, returns created", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C77" } },
      }));

      const rows = [{ name: "A" }, { name: "B" }];
      const created = [{ id: 1, name: "A" }, { id: 2, name: "B" }];

      participantService.importParticipants.mockResolvedValueOnce(created);

      const result = await importParticipantsAsync(rows)(dispatch, getState);

      expect(participantService.importParticipants).toHaveBeenCalledWith([
        { name: "A", competitionId: "C77" },
        { name: "B", competitionId: "C77" },
      ]);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_PARTICIPANTS",
          payload: created,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.importedParticipantData",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );

      expect(result).toEqual(created);
    });

    test("on failure dispatches failedImportParticipantData notification", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C77" } },
      }));

      participantService.importParticipants.mockRejectedValueOnce(new Error("no"));

      const result = await importParticipantsAsync([{ name: "A" }])(dispatch, getState);

      expect(result).toBeUndefined();
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedImportParticipantData",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });
});
