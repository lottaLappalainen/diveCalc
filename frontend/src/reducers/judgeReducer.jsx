import {
  SET_JUDGES,
  ADD_JUDGE,
  UPDATE_JUDGE,
  DELETE_JUDGE,
  ADD_JUDGE_TO_EVENT,
  CLEAR_JUDGES
} from "../actions/judgeActions";
import { DELETE_COMPETITION, SET_CURRENT_COMPETITION } from "../actions/competitionActions";

const initialState = { judges: [] };

export default function judgeReducer(state = initialState, action) {
  switch (action.type) {
    case SET_CURRENT_COMPETITION:
    case DELETE_COMPETITION:
    case CLEAR_JUDGES: {
      // Only clear judges when deleting a competition
      //localStorage.setItem("judges", JSON.stringify([]));
      return { judges: [] };
    }

    case SET_JUDGES: {
      return { ...state, judges: Array.isArray(action.payload) ? action.payload : [] };
    }

    case ADD_JUDGE: {
      const newJudges = [...state.judges, action.payload];
      //localStorage.setItem("judges", JSON.stringify(newJudges));
      return { ...state, judges: newJudges };
    }

    case UPDATE_JUDGE: {
      const { judgeId, updates } = action.payload;
      const updatedJudges = state.judges.map((j) =>
        j.id === judgeId ? { ...j, ...updates } : j
      );
      //localStorage.setItem("judges", JSON.stringify(updatedJudges));
      return {
        ...state,
        judges: updatedJudges,
      };
    }

    case DELETE_JUDGE: {
      const filteredJudges = state.judges.filter(
        (j) => j.id !== action.payload
      );
      //localStorage.setItem("judges", JSON.stringify(filteredJudges));
      return {
        ...state,
        judges: filteredJudges,
      };
    }

    case ADD_JUDGE_TO_EVENT: {
      const { eventId, judge } = action.payload;
      const exists = state.judges.some((j) => j.id === judge.id);

      const updatedJudges = exists
        ? state.judges.map((j) =>
            j.id === judge.id
              ? {
                  ...j,
                  events: Array.isArray(j.events)
                    ? Array.from(new Set([...j.events, eventId]))
                    : [eventId],
                }
              : j
          )
        : [
            ...state.judges,
            {
              ...judge,
              events: Array.isArray(judge.events)
                ? Array.from(new Set([...judge.events, eventId]))
                : [eventId],
            },
          ];

      //localStorage.setItem("judges", JSON.stringify(updatedJudges));
      return { ...state, judges: updatedJudges };
    }

    default:
      return state;
  }
}
