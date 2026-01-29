import { describe, test, expect, jest, beforeEach, afterEach } from "@jest/globals";

jest.unstable_mockModule("../../../services/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.unstable_mockModule("../../../services/eventDiversService", () => ({
  __esModule: true,
  listEventDivers: jest.fn(),
  addEventDiver: jest.fn(),
  removeEventDiver: jest.fn(),
  reorderEventDivers: jest.fn(),
  getDiversByParticipantId: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const eventDiversService = await import("../../../services/eventDiversService");

const {
  loadEventDiversAsync,
  fetchDiversByParticipantAsync,
  addDiverToEventAsync,
  removeDiverFromEventAsync,
  randomizeEventDiversAsync,
} = await import("../eventDiversAsyncActions");

await import("../../eventActions.jsx");
await import("../../notificationActions.jsx");

describe("eventDiversAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("loadEventDiversAsync", () => {
    test("dispatches UPDATE_EVENT({divers}) + success notification", async () => {
      const dispatch = jest.fn();
      const eventId = 10;

      const divers = [{ id: 1 }, { id: 2 }];
      eventDiversService.listEventDivers.mockResolvedValueOnce(divers);

      await loadEventDiversAsync(eventId)(dispatch);

      expect(eventDiversService.listEventDivers).toHaveBeenCalledWith(eventId);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: { eventId, updates: { divers } },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedEventDivers",
            stateType: "success",
          }),
        })
      );
    });

    test("on failure dispatches failedFetchEventDivers notification", async () => {
      const dispatch = jest.fn();
      eventDiversService.listEventDivers.mockRejectedValueOnce(new Error("no"));

      await loadEventDiversAsync(10)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedFetchEventDivers",
            stateType: "error",
          }),
        })
      );
    });
  });

  describe("fetchDiversByParticipantAsync", () => {
    test("merges divers into existing events: removes old entries for participant, adds fetched, skips missing events", async () => {
      const dispatch = jest.fn();
      const participantId = 7;

      // Service returns rows for two events; one exists, one doesn't.
      const fetched = [
        { id: "a", eventId: 100, participantId: 7, foo: 1 },
        { id: "b", eventId: 100, participantId: 7, foo: 2 },
        { id: "x", eventId: 999, participantId: 7, foo: 9 }, // event 999 not in store -> should be skipped
      ];

      eventDiversService.getDiversByParticipantId.mockResolvedValueOnce(fetched);

      const getState = jest.fn(() => ({
        events: {
          byId: {
            100: {
              id: 100,
              divers: [
                { id: "old1", eventId: 100, participantId: 7, old: true }, // should be removed
                { id: "keep", eventId: 100, participantId: 8 }, // should remain
              ],
            },
            // no 999
          },
        },
      }));

      await fetchDiversByParticipantAsync(participantId)(dispatch, getState);

      expect(eventDiversService.getDiversByParticipantId).toHaveBeenCalledWith(participantId);

      // For eventId 100:
      // - remove old rows for participantId=7
      // - keep others
      // - add fetched rows for event 100
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: {
            eventId: "100",
            updates: {
              divers: expect.arrayContaining([
                { id: "keep", eventId: 100, participantId: 8 },
                { id: "a", eventId: 100, participantId: 7, foo: 1 },
                { id: "b", eventId: 100, participantId: 7, foo: 2 },
              ]),
            },
          },
        })
      );

      // Should NOT dispatch UPDATE_EVENT for event 999 (not in store)
      const updateCalls = dispatch.mock.calls
        .map((c) => c[0])
        .filter((a) => a?.type === "UPDATE_EVENT");
      expect(updateCalls.some((a) => a.payload?.eventId === "999")).toBe(false);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedDiversByParticipant",
            stateType: "success",
          }),
        })
      );
    });

    test("on failure dispatches failedFetchDiversByParticipant (silences console.error)", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({ events: { byId: {} } }));

      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      eventDiversService.getDiversByParticipantId.mockRejectedValueOnce(new Error("no"));

      await fetchDiversByParticipantAsync(7)(dispatch, getState);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedFetchDiversByParticipant",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("addDiverToEventAsync", () => {
    test("dispatches UPDATE_EVENT({divers}) + success notification", async () => {
      const dispatch = jest.fn();
      const divers = [{ id: 1 }];

      eventDiversService.addEventDiver.mockResolvedValueOnce(divers);

      await addDiverToEventAsync(10, 5)(dispatch);

      expect(eventDiversService.addEventDiver).toHaveBeenCalledWith(10, 5);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: { eventId: 10, updates: { divers } },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.addedDiverToEvent",
            stateType: "success",
          }),
        })
      );
    });

    test("on failure dispatches failedAddDiverToEvent notification", async () => {
      const dispatch = jest.fn();
      eventDiversService.addEventDiver.mockRejectedValueOnce(new Error("no"));

      await addDiverToEventAsync(10, 5)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedAddDiverToEvent",
            stateType: "error",
          }),
        })
      );
    });
  });

  describe("removeDiverFromEventAsync", () => {
    test("dispatches UPDATE_EVENT({divers}) + success notification", async () => {
      const dispatch = jest.fn();
      const divers = [];

      eventDiversService.removeEventDiver.mockResolvedValueOnce(divers);

      await removeDiverFromEventAsync(10, 5)(dispatch);

      expect(eventDiversService.removeEventDiver).toHaveBeenCalledWith(10, 5);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: { eventId: 10, updates: { divers } },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.removedDiverFromEvent",
            stateType: "success",
          }),
        })
      );
    });

    test("on failure dispatches failedRemoveDiverFromEvent notification", async () => {
      const dispatch = jest.fn();
      eventDiversService.removeEventDiver.mockRejectedValueOnce(new Error("no"));

      await removeDiverFromEventAsync(10, 5)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedRemoveDiverFromEvent",
            stateType: "error",
          }),
        })
      );
    });
  });

  describe("randomizeEventDiversAsync", () => {
    const originalRandom = Math.random;

    afterEach(() => {
      Math.random = originalRandom;
    });

    test("if <= 1 diver: dispatches notEnoughDiversToRandomize and does NOT call API", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        events: { byId: { 10: { divers: [{ id: 1 }] } } },
      }));

      await randomizeEventDiversAsync(10)(dispatch, getState);

      expect(eventDiversService.reorderEventDivers).not.toHaveBeenCalled();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.notEnoughDiversToRandomize",
            stateType: "error",
          }),
        })
      );
    });

    test("reorders divers: calls reorderEventDivers with shuffled ids, dispatches UPDATE_EVENT + success notification", async () => {
      const dispatch = jest.fn();

      // deterministically shuffle: ids sorted by random value
      // we control Math.random outputs to ensure stable order
      const seq = [0.9, 0.1, 0.5];
      let idx = 0;
      Math.random = () => seq[idx++];

      const getState = jest.fn(() => ({
        events: {
          byId: {
            10: { divers: [{ id: "A" }, { id: "B" }, { id: "C" }] },
          },
        },
      }));

      // With random values [A:0.9, B:0.1, C:0.5] => sorted => [B, C, A]
      const updatedDivers = [{ id: "B" }, { id: "C" }, { id: "A" }];
      eventDiversService.reorderEventDivers.mockResolvedValueOnce(updatedDivers);

      await randomizeEventDiversAsync(10)(dispatch, getState);

      expect(eventDiversService.reorderEventDivers).toHaveBeenCalledWith(10, ["B", "C", "A"]);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: { eventId: 10, updates: { divers: updatedDivers } },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.orderRandomizedEventDivers",
            stateType: "success",
          }),
        })
      );
    });

    test("on reorder failure dispatches failedRandomizeEventDivers notification", async () => {
      const dispatch = jest.fn();

      Math.random = () => 0.2; // doesn't matter here

      const getState = jest.fn(() => ({
        events: { byId: { 10: { divers: [{ id: "A" }, { id: "B" }] } } },
      }));

      eventDiversService.reorderEventDivers.mockRejectedValueOnce(new Error("no"));

      await randomizeEventDiversAsync(10)(dispatch, getState);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedRandomizeEventDivers",
            stateType: "error",
          }),
        })
      );
    });
  });
});
