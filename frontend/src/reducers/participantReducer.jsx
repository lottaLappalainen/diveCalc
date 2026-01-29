import {
  ADD_PARTICIPANT,
  UPDATE_PARTICIPANT,
  DELETE_PARTICIPANT,
  LOAD_PARTICIPANTS_FROM_FILE,
  SET_PARTICIPANTS,
} from "../actions/participantActions";
import { CLEAR_PARTICIPANTS } from "../actions/participantActions";
import {
  DELETE_COMPETITION,
  SET_CURRENT_COMPETITION,
} from "../actions/competitionActions";

const initialState = { participants: [] };

export default function participantReducer(state = initialState, action) {
  switch (action.type) {
    case SET_CURRENT_COMPETITION: {
      // Only clear participants if competition is being set to null/undefined
      if (!action.payload) {
        return { participants: [] };
      }
      return state; // Keep existing participants when switching to a valid competition
    }

    case DELETE_COMPETITION:
    case CLEAR_PARTICIPANTS: {
      //localStorage.setItem("participants", JSON.stringify([]));
      return { participants: [] };
    }

    case SET_PARTICIPANTS:
      return {
        ...state,
        participants: Array.isArray(action.payload) ? action.payload : [],
      };

    case ADD_PARTICIPANT:
      return {
        ...state,
        participants: [...state.participants, action.payload],
      };

    case UPDATE_PARTICIPANT: {
      const { participantId, updates } = action.payload;
      return {
        ...state,
        participants: state.participants.map((p) =>
          p.id === participantId ? { ...p, ...updates } : p
        ),
      };
    }

    case DELETE_PARTICIPANT:
      return {
        ...state,
        participants: state.participants.filter((p) => p.id !== action.payload),
      };

    case LOAD_PARTICIPANTS_FROM_FILE: {
      const participants = Array.isArray(action.payload?.participants)
        ? action.payload.participants
        : Array.isArray(action.payload)
        ? action.payload
        : [];
      return { ...state, participants };
    }

    default:
      return state;
  }
}
