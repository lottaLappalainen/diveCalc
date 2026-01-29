import { describe, test, expect, jest } from "@jest/globals";

jest.unstable_mockModule("../../utils/id", () => ({
    makeId: () => "event_test_id",
}));

const actions = await import("../eventActions");

const {
    ADD_EVENT,
    UPDATE_EVENT,
    DELETE_EVENT,
    CLEAR_EVENTS,
    UPDATE_EVENT_RESULTS,
    addEvent,
    updateEvent,
    deleteEvent,
    clearEvents,
    updateEventResults,
} = actions;

describe("eventActions", () => {
    test("addEvent uses existing id when provided", () => {
        const eventData = { id: 10, name: "Existing id event" };
        const action = addEvent(eventData, 5);

        expect(action.type).toBe(ADD_EVENT);
        expect(action.payload.id).toBe(10);
        expect(action.payload.name).toBe("Existing id event");
        expect(action.payload.competitionId).toBe(5);
    });

    test("addEvent uses makeId when id is missing and attaches competitionId", () => {
        const eventData = { name: "New event" };
        const action = addEvent(eventData, 7);

        expect(action.type).toBe(ADD_EVENT);
        expect(action.payload.id).toBe("event_test_id");
        expect(action.payload.name).toBe("New event");
        expect(action.payload.competitionId).toBe(7);
    });

    test("updateEvent returns payload with eventId and updates", () => {
        const updated = { id: 123, name: "Updated event" };
        const action = updateEvent(123, updated);

        expect(action).toEqual({
            type: UPDATE_EVENT,
            payload: { eventId: 123, updates: updated },
        });
    });

    test("deleteEvent returns event id directly in payload", () => {
        const action = deleteEvent(42);

        expect(action).toEqual({
            type: DELETE_EVENT,
            payload: 42,
        });
    });

    test("clearEvents returns only type", () => {
        const action = clearEvents();

        expect(action).toEqual({
            type: CLEAR_EVENTS,
        });
    });

    test("updateEventResults returns correct type and payload", () => {
        const results = [{ rank: 1, score: 300 }];
        const action = updateEventResults(9, results);

        expect(action).toEqual({
            type: UPDATE_EVENT_RESULTS,
            payload: { eventId: 9, results },
        });
    });
});