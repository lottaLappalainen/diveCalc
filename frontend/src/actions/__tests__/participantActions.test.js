import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../../utils/id", () => ({
  __esModule: true,
  makeId: jest.fn(() => "p_123"),
}));

const { makeId } = await import("../../utils/id");
const actions = await import("../participantActions.jsx");

describe("participantActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("addParticipant uses makeId('p_') when id missing and merges competitionId", () => {
    const action = actions.addParticipant({ name: "Sang" }, "C1");

    expect(makeId).toHaveBeenCalledWith("p_");
    expect(action).toEqual({
      type: actions.ADD_PARTICIPANT,
      payload: { name: "Sang", id: "p_123", competitionId: "C1" },
    });
  });

  test("addParticipant uses existing id when provided", () => {
    const action = actions.addParticipant({ id: "p9", name: "B" }, "C2");
    expect(makeId).not.toHaveBeenCalled();
    expect(action).toEqual({
      type: actions.ADD_PARTICIPANT,
      payload: { id: "p9", name: "B", competitionId: "C2" },
    });
  });

  test("updateParticipant default updates = {} and returns UPDATE_PARTICIPANT", () => {
    expect(actions.updateParticipant("p1")).toEqual({
      type: actions.UPDATE_PARTICIPANT,
      payload: { participantId: "p1", updates: {} },
    });

    expect(actions.updateParticipant("p1", { age: 10 })).toEqual({
      type: actions.UPDATE_PARTICIPANT,
      payload: { participantId: "p1", updates: { age: 10 } },
    });
  });

  test("deleteParticipant returns DELETE_PARTICIPANT", () => {
    expect(actions.deleteParticipant("p1")).toEqual({
      type: actions.DELETE_PARTICIPANT,
      payload: "p1",
    });
  });

  test("loadParticipantsFromFile returns LOAD_PARTICIPANTS_FROM_FILE with participants + competitionId", () => {
    const fileData = [{ id: 1 }, { id: 2 }];
    expect(actions.loadParticipantsFromFile(fileData, "C1")).toEqual({
      type: actions.LOAD_PARTICIPANTS_FROM_FILE,
      payload: { participants: fileData, competitionId: "C1" },
    });
  });

  test("clearParticipants returns CLEAR_PARTICIPANTS", () => {
    expect(actions.clearParticipants()).toEqual({ type: actions.CLEAR_PARTICIPANTS });
  });

  test("setParticipants returns SET_PARTICIPANTS (default [])", () => {
    expect(actions.setParticipants()).toEqual({
      type: actions.SET_PARTICIPANTS,
      payload: [],
    });

    const participants = [{ id: "p1" }];
    expect(actions.setParticipants(participants)).toEqual({
      type: actions.SET_PARTICIPANTS,
      payload: participants,
    });
  });
});
