import { makeId } from "../utils/id";

export const SET_JUDGES = "SET_JUDGES";
export const ADD_JUDGE = "ADD_JUDGE";
export const UPDATE_JUDGE = "UPDATE_JUDGE";
export const DELETE_JUDGE = "DELETE_JUDGE";
export const ADD_JUDGE_TO_EVENT = "ADD_JUDGE_TO_EVENT";
export const UPDATE_EVENT_JUDGES = "UPDATE_EVENT_JUDGES";
export const CLEAR_JUDGES = "CLEAR_JUDGES";

export const setJudges = (judges = []) => ({
  type: SET_JUDGES,
  payload: judges,
});

export const addJudge = (judgeData = {}, competitionId) => {
  const id = judgeData.id || makeId("judge_");
  return { type: ADD_JUDGE, payload: { ...judgeData, id, competitionId } };
};

export const updateJudge = (judgeId, updates) => ({
  type: UPDATE_JUDGE,
  payload: { judgeId, updates },
});

export const deleteJudge = (judgeId) => ({
  type: DELETE_JUDGE,
  payload: judgeId,
});

export const addJudgeToEvent = (eventId, judge) => ({
  type: ADD_JUDGE_TO_EVENT,
  payload: { eventId, judge },
});

export const updateEventJudges = (eventId, judges) => ({
  type: UPDATE_EVENT_JUDGES,
  payload: { eventId, judges },
});

export const clearJudges = () => ({
  type: CLEAR_JUDGES,
});
