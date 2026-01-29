/* eslint-env jest */
import { describe, test, expect, jest } from "@jest/globals";

jest.unstable_mockModule("../../utils/id", () => ({
    makeId: () => "comp_test_id",
}));

const actions = await import("../competitionActions");

const {
    CREATE_COMPETITION,
    MODIFY_COMPETITION,
    DELETE_COMPETITION,
    SET_COMPETITIONS,
    SET_CURRENT_COMPETITION,
    setCompetitions,
    setCurrentCompetition,
    createCompetition,
    modifyCompetition,
    deleteCompetition,
} = actions;

describe("competitionActions", () => {
    test("setCompetitions returns correct type and payload", () => {
        const items = [{ id: 1 }, { id: 2 }];
        const action = setCompetitions(items);

        expect(action).toEqual({
            type: SET_COMPETITIONS,
            payload: items,
        });
    });

    test("setCurrentCompetition returns correct type and payload", () => {
        const comp = { id: 123, name: "Test comp" };
        const action = setCurrentCompetition(comp);

        expect(action).toEqual({
            type: SET_CURRENT_COMPETITION,
            payload: comp,
        });
    });

    test("createCompetition fills defaults and uses makeId when id is missing", () => {
        const data = { name: "My Comp", location: "Tampere" };
        const action = createCompetition(data);

        expect(action.type).toBe(CREATE_COMPETITION);
        expect(action.payload.id).toBe("comp_test_id"); // mocked
        expect(action.payload.name).toBe("My Comp");
        expect(action.payload.location).toBe("Tampere");
        expect(action.payload.eventIds).toEqual([]); // default
        expect(action.payload.participantIds).toEqual([]);
        expect(action.payload.judgeIds).toEqual([]);
        expect(action.payload.teamIds).toEqual([]);
    });

    test("modifyCompetition wraps given fields in correct action", () => {
        const updated = { id: 123, name: "Updated" };
        const action = modifyCompetition(updated);

        expect(action).toEqual({
            type: MODIFY_COMPETITION,
            payload: updated,
        });
    });

    test("deleteCompetition returns competition id in payload", () => {
        const action = deleteCompetition(123);

        expect(action).toEqual({
            type: DELETE_COMPETITION,
            payload: { competitionId: 123 },
        });
    });
});