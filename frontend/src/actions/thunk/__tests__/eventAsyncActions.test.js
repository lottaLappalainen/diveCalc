import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../../../services/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

jest.unstable_mockModule("../../../services/eventService", () => ({
  __esModule: true,
  fetchEventsByCompetition: jest.fn(),
  createEvent: jest.fn(),
  updateEventApi: jest.fn(),
  deleteEventApi: jest.fn(),
}));

// loadEventsForCompetitionAsync dispatches these thunks too -> mock them as thunk creators
jest.unstable_mockModule("../../thunk/judgeAsyncActions", () => ({
  __esModule: true,
  fetchEventJudgesAsync: jest.fn(() => ({ type: "FETCH_EVENT_JUDGES_ASYNC_MOCK" })),
}));

jest.unstable_mockModule("../../thunk/eventDiversAsyncActions", () => ({
  __esModule: true,
  loadEventDiversAsync: jest.fn(() => ({ type: "LOAD_EVENT_DIVERS_ASYNC_MOCK" })),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const eventService = await import("../../../services/eventService");
const { fetchEventJudgesAsync } = await import("../../thunk/judgeAsyncActions");
const { loadEventDiversAsync } = await import("../../thunk/eventDiversAsyncActions");

const {
  loadEventsForCompetitionAsync,
  createEventAsync,
  updateEventAsync,
  deleteEventAsync,
} = await import("../../thunk/eventAsyncActions");

// keep parity with your working pattern
await import("../../eventActions");

describe("eventAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("loadEventsForCompetitionAsync", () => {
    test("clears events if competitionId differs, then adds events and loads judges/divers", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        events: { competitionId: "OLD_COMP" },
      }));

      const competitionId = "NEW_COMP";
      const eventsList = [{ id: 1, name: "E1" }, { id: 2, name: "E2" }];

      eventService.fetchEventsByCompetition.mockResolvedValueOnce(eventsList);

      await loadEventsForCompetitionAsync(competitionId)(dispatch, getState);

      expect(eventService.fetchEventsByCompetition).toHaveBeenCalledWith(competitionId);

      // because OLD_COMP !== NEW_COMP -> clearEvents() dispatched
      expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: "CLEAR_EVENTS" }));

      // adds each event with ADD_EVENT
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "ADD_EVENT",
          payload: expect.objectContaining({ id: 1, competitionId }),
        })
      );
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "ADD_EVENT",
          payload: expect.objectContaining({ id: 2, competitionId }),
        })
      );

      // also dispatches judge + diver thunks per event
      expect(fetchEventJudgesAsync).toHaveBeenCalledWith(1);
      expect(fetchEventJudgesAsync).toHaveBeenCalledWith(2);
      expect(loadEventDiversAsync).toHaveBeenCalledWith(1);
      expect(loadEventDiversAsync).toHaveBeenCalledWith(2);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedEvents",
            stateType: "success",
          }),
        })
      );
    });

    test("dispatches failedFetchEvents on failure (silences console.error)", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({ events: { competitionId: "X" } }));

      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      eventService.fetchEventsByCompetition.mockRejectedValueOnce(new Error("fail"));

      await loadEventsForCompetitionAsync("X")(dispatch, getState);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedFetchEvents",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("createEventAsync", () => {
    test("dispatches ADD_EVENT and success notification", async () => {
      const dispatch = jest.fn();

      const competitionId = "COMP1";
      const eventData = { name: "New Event" };
      const created = { id: 5, name: "New Event" };

      eventService.createEvent.mockResolvedValueOnce(created);

      const result = await createEventAsync(eventData, competitionId)(dispatch);

      expect(eventService.createEvent).toHaveBeenCalledWith({
        ...eventData,
        competitionId,
      });

      // addEvent -> ADD_EVENT with payload { ...created, competitionId }
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "ADD_EVENT",
          payload: expect.objectContaining({
            id: 5,
            name: "New Event",
            competitionId,
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.eventCreated",
            stateType: "success",
          }),
        })
      );

      expect(result).toEqual(created);
    });

    test("dispatches failedCreateEvent and rethrows (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      eventService.createEvent.mockRejectedValueOnce(new Error("Create failed"));

      await expect(createEventAsync({ name: "x" }, "C")(dispatch)).rejects.toThrow(
        "Create failed"
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedCreateEvent",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("updateEventAsync", () => {
    test("dispatches UPDATE_EVENT and success notification", async () => {
      const dispatch = jest.fn();

      const eventId = 7;
      const updates = { name: "Updated Event" };
      const updatedFromApi = { id: 7, name: "Updated Event" };

      eventService.updateEventApi.mockResolvedValueOnce(updatedFromApi);

      const result = await updateEventAsync(eventId, updates)(dispatch);

      expect(eventService.updateEventApi).toHaveBeenCalledWith(eventId, updates);

      // updateEvent(eventId, updated) -> UPDATE_EVENT payload { eventId, updates: updated }
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: expect.objectContaining({
            eventId,
            updates: updatedFromApi,
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.eventUpdated",
            stateType: "success",
          }),
        })
      );

      expect(result).toEqual(updatedFromApi);
    });

    test("dispatches failedUpdateEvent and rethrows (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      eventService.updateEventApi.mockRejectedValueOnce(new Error("Update failed"));

      await expect(updateEventAsync(1, { name: "x" })(dispatch)).rejects.toThrow(
        "Update failed"
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedUpdateEvent",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("deleteEventAsync", () => {
    test("dispatches DELETE_EVENT (payload is eventId) and success notification", async () => {
      const dispatch = jest.fn();
      const eventId = 9;

      eventService.deleteEventApi.mockResolvedValueOnce();

      await deleteEventAsync(eventId)(dispatch);

      expect(eventService.deleteEventApi).toHaveBeenCalledWith(eventId);

      // deleteEvent(eventId) -> DELETE_EVENT payload is just the id
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "DELETE_EVENT",
          payload: eventId,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.eventDeleted",
            stateType: "success",
          }),
        })
      );
    });

    test("dispatches failedDeleteEvent and rethrows (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      eventService.deleteEventApi.mockRejectedValueOnce(new Error("Delete failed"));

      await expect(deleteEventAsync(1)(dispatch)).rejects.toThrow("Delete failed");

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedDeleteEvent",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });
});
