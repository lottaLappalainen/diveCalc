import { describe, test, expect} from "@jest/globals";
import competitionReducer from "../competitionReducer";
import {
    CREATE_COMPETITION,
    MODIFY_COMPETITION,
    DELETE_COMPETITION,
    SET_COMPETITIONS,
    SET_CURRENT_COMPETITION,
} from "../../actions/competitionActions";
import { ADD_EVENT, DELETE_EVENT } from "../../actions/eventActions";

const initialState = {
    list: [],
    currentCompetition: null,
    selectedCompetitionId: null,
};

describe("competitionReducer", () => {
    test("returns initial state by default", () => {
        const state = competitionReducer(undefined, { type: "@@INIT" });
        expect(state.list).toEqual([]);
        expect(state.currentCompetition).toBeNull();
    });

    test("SET_COMPETITIONS replaces list", () => {
        const comps = [{ id: 1 }, { id: 2 }];
        const state = competitionReducer(initialState, {
            type: SET_COMPETITIONS,
            payload: comps,
        });

        expect(state.list).toEqual(comps);
    });

    test("SET_CURRENT_COMPETITION sets currentCompetition and selectedCompetitionId", () => {
        const comp = { id: 10, name: "Test" };
        const state = competitionReducer(initialState, {
            type: SET_CURRENT_COMPETITION,
            payload: comp,
        });

        expect(state.currentCompetition).toEqual(comp);
        expect(state.selectedCompetitionId).toBe(10);
    });

    test("CREATE_COMPETITION sets currentCompetition and adds to list", () => {
        const action = {
            type: CREATE_COMPETITION,
            payload: {
                id: "comp_1",
                name: "Created",
                eventIds: [],
                participantIds: [],
                judgeIds: [],
                teamIds: [],
            },
        };

        const state = competitionReducer(initialState, action);

        expect(state.currentCompetition.id).toBe("comp_1");
        expect(state.list).toHaveLength(1);
        expect(state.list[0].id).toBe("comp_1");
    });

    test("ADD_EVENT adds event id to currentCompetition.eventIds", () => {
        const base = {
            ...initialState,
            currentCompetition: { id: "c1", eventIds: [] },
        };

        const state = competitionReducer(base, {
            type: ADD_EVENT,
            payload: { id: "e1" },
        });

        expect(state.currentCompetition.eventIds).toEqual(["e1"]);
    });

    test("DELETE_EVENT removes event id from currentCompetition.eventIds", () => {
        const base = {
            ...initialState,
            currentCompetition: { id: "c1", eventIds: ["e1", "e2"] },
        };

        const state = competitionReducer(base, {
            type: DELETE_EVENT,
            payload: "e1",
        });

        expect(state.currentCompetition.eventIds).toEqual(["e2"]);
    });

    test("DELETE_COMPETITION clears currentCompetition and removes from list", () => {
        const base = {
            list: [{ id: "c1" }, { id: "c2" }],
            currentCompetition: { id: "c1" },
            selectedCompetitionId: "c1",
        };

        const state = competitionReducer(base, {
            type: DELETE_COMPETITION,
            payload: { competitionId: "c1" },
        });

        expect(state.currentCompetition).toBeNull();
        expect(state.list).toEqual([{ id: "c2" }]);
    });
});