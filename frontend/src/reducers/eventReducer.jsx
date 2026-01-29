import { v4 as uuidv4 } from "uuid";
import { ADD_EVENT, UPDATE_EVENT, DELETE_EVENT, UPDATE_EVENT_RESULTS, CLEAR_EVENTS } from "../actions/eventActions";
import { UPDATE_EVENT_JUDGES } from "../actions/judgeActions";

const initialState = { byId: {}, allIds: [] };

export default function eventReducer(state = initialState, action) {
  switch (action.type) {
    case CLEAR_EVENTS: {
      //localStorage.setItem("events", JSON.stringify({ byId: {}, allIds: [], competitionId: null }));
      return { byId: {}, allIds: [], competitionId: null };
    }

    case ADD_EVENT: {
      const event = { ...action.payload, id: action.payload.id || uuidv4() };
      const prevAll = Array.isArray(state.allIds) ? state.allIds : [];

      const allIds = prevAll.includes(event.id)
        ? prevAll
        : [...prevAll, event.id];

      const nextState = {
        byId: { ...(state.byId || {}), [event.id]: event },
        allIds,
        competitionId: action.payload.competitionId || state.competitionId || null, // store which competition these belong to
      };
      //localStorage.setItem("events", JSON.stringify(nextState)); 
      return nextState;
    }

    case UPDATE_EVENT: {
      const { eventId, updates } = action.payload;
      const existing = state.byId?.[eventId];
      if (!existing) return state;
      const nextState = {
        ...state,
        byId: { ...state.byId, [eventId]: { ...existing, ...updates } },
        allIds: Array.isArray(state.allIds) ? [...state.allIds] : [],
      };
      //localStorage.setItem("events", JSON.stringify(nextState));
      return nextState;
    }

    case UPDATE_EVENT_JUDGES: {
      const { eventId, judges } = action.payload;
      const existing = state.byId?.[eventId];
      if (!existing) return state;
      const nextState = {
        ...state,
        byId: { ...state.byId, [eventId]: { ...existing, judges: [...judges] } },
        allIds: Array.isArray(state.allIds) ? [...state.allIds] : [],
      };
      //localStorage.setItem("events", JSON.stringify(nextState)); 
      return nextState;
    }

    case DELETE_EVENT: {
      const eventId = action.payload;
      const { [eventId]: _, ...restById } = state.byId || {};
      const nextState = {
        byId: restById,
        allIds: Array.isArray(state.allIds)
          ? state.allIds.filter((id) => id !== eventId)
          : [],
        competitionId: state.competitionId || null,
      };
      //localStorage.setItem("events", JSON.stringify(nextState));
      return nextState;
    }

    case UPDATE_EVENT_RESULTS: {
      const { eventId, results } = action.payload;
      const existing = state.byId?.[eventId];
      if (!existing) return state;

      const nextState = {
        ...state,
        byId: {
          ...state.byId,
          [eventId]: {
            ...existing,
            results, 
          },
        },
      };
      //localStorage.setItem("events", JSON.stringify(nextState)); 
      return nextState;
    }

    default:
      return state;
  }
}
