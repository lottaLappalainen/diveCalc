import { describe, test, expect } from "@jest/globals";
import diveReducer from "../diveReducer";
import {
    SET_DIVER_DIVES,
    CLEAR_DIVER_DIVES,
    CLEAR_ALL_DIVES,
    makeDiveKey,
} from "../../actions/diveActions";

describe("diveReducer", () => {
    const initialState = {
        byKey: {},
        loading: false,
        error: null,
    };

    test("returns initial state by default", () => {
        const state = diveReducer(undefined, { type: "@@INIT" });
        expect(state).toEqual(initialState);
    });

    test("SET_DIVER_DIVES adds dives for key", () => {
        const key = makeDiveKey("ev1", "p1");
        const dives = [{ diveNumber: 1 }, { diveNumber: 2 }];

        const action = {
            type: SET_DIVER_DIVES,
            payload: { key, eventId: "ev1", participantId: "p1", dives },
        };

        const state = diveReducer(initialState, action);

        expect(state.byKey[key]).toEqual(dives);
        // ensure it's a copy, not the same reference
        expect(state.byKey[key]).not.toBe(dives);
        expect(state.loading).toBe(false);
        expect(state.error).toBeNull();
    });

    test("CLEAR_DIVER_DIVES removes dives for key", () => {
        const key = makeDiveKey("ev1", "p1");
        const startState = {
            ...initialState,
            byKey: {
                [key]: [{ diveNumber: 1 }],
                other: [{ diveNumber: 5 }],
            },
        };

        const action = {
            type: CLEAR_DIVER_DIVES,
            payload: { key, eventId: "ev1", participantId: "p1" },
        };

        const state = diveReducer(startState, action);
        expect(state.byKey[key]).toBeUndefined();
        expect(state.byKey.other).toEqual([{ diveNumber: 5 }]);
    });

    test("CLEAR_ALL_DIVES resets to initialState", () => {
        const startState = {
            byKey: { "ev1:p1": [{ diveNumber: 1 }] },
            loading: true,
            error: "oops",
        };

        const action = { type: CLEAR_ALL_DIVES };
        const state = diveReducer(startState, action);

        expect(state).toEqual(initialState);
    });
});