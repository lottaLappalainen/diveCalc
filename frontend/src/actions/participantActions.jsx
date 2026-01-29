import { makeId } from "../utils/id";

export const ADD_PARTICIPANT = "ADD_PARTICIPANT";
export const UPDATE_PARTICIPANT = "UPDATE_PARTICIPANT";
export const DELETE_PARTICIPANT = "DELETE_PARTICIPANT";
export const LOAD_PARTICIPANTS_FROM_FILE = "LOAD_PARTICIPANTS_FROM_FILE";
export const CLEAR_PARTICIPANTS = "CLEAR_PARTICIPANTS";
export const SET_PARTICIPANTS = "SET_PARTICIPANTS";

export const addParticipant = (participantData = {}, competitionId) => {
  const id = participantData.id || makeId("p_");
  return {
    type: ADD_PARTICIPANT,
    payload: { ...participantData, id, competitionId },
  };
};

export const updateParticipant = (participantId, updates = {}) => ({
  type: UPDATE_PARTICIPANT,
  payload: { participantId, updates },
});

export const deleteParticipant = (participantId) => ({
  type: DELETE_PARTICIPANT,
  payload: participantId,
});

export const loadParticipantsFromFile = (fileData, competitionId) => ({
  type: LOAD_PARTICIPANTS_FROM_FILE,
  payload: { participants: fileData, competitionId },
});

export const clearParticipants = () => ({
  type: CLEAR_PARTICIPANTS,
});

export const setParticipants = (participants = []) => ({
  type: SET_PARTICIPANTS,
  payload: participants,
});
