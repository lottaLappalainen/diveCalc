import { describe, test, expect } from "@jest/globals";

import {
    SET_DIVER_DIVES,
    CLEAR_DIVER_DIVES,
    CLEAR_ALL_DIVES,
    makeDiveKey,
    setDiverDives,
    clearDiverDives,
    clearAllDives,
} from "../diveActions";

describe("diveActions", () => {
    test("makeDiveKey builds 'eventId:participantId'", () => {
        expect(makeDiveKey(1, 2)).toBe("1:2");
        expect(makeDiveKey("ev-10", "p-99")).toBe("ev-10:p-99");
    });

    test("setDiverDives returns correct type and payload", () => {
        const dives = [{ diveNumber: 1 }, { diveNumber: 2 }];
        const action = setDiverDives("ev1", "p1", dives);

        expect(action.type).toBe(SET_DIVER_DIVES);
        expect(action.payload).toEqual({
            key: "ev1:p1",
            eventId: "ev1",
            participantId: "p1",
            dives,
        });
    });

    test("clearDiverDives returns correct type and payload", () => {
        const action = clearDiverDives("ev1", "p1");

        expect(action.type).toBe(CLEAR_DIVER_DIVES);
        expect(action.payload).toEqual({
            key: "ev1:p1",
            eventId: "ev1",
            participantId: "p1",
        });
    });

    test("clearAllDives returns correct type only", () => {
        const action = clearAllDives();
        expect(action.type).toBe(CLEAR_ALL_DIVES);
        expect(action.payload).toBeUndefined();
    });
});