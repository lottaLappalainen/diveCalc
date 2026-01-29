import {
  CREATE_COMPETITION,
  MODIFY_COMPETITION,
  DELETE_COMPETITION,
  SET_COMPETITIONS,
  SET_CURRENT_COMPETITION,
} from "../actions/competitionActions";
import { ADD_EVENT, DELETE_EVENT, CLEAR_EVENTS } from "../actions/eventActions"; // 🧹 Added CLEAR_EVENTS import

const loadSelectedId = () => {
  try {
    const v = localStorage.getItem("selectedCompetitionId");
    return v ?? null;
  } catch {
    return null;
  }
};

const initialState = {
  list: [],
  currentCompetition: null,
  selectedCompetitionId: loadSelectedId(),
};

export default function competitionReducer(state = initialState, action) {
  let nextState = state;

  switch (action.type) {
    case SET_COMPETITIONS: {
      nextState = {
        ...state,
        list: Array.isArray(action.payload) ? action.payload : [],
      };
      break;
    }

    case SET_CURRENT_COMPETITION: {
      const comp = action.payload || null;
      nextState = {
        ...state,
        currentCompetition: comp,
        selectedCompetitionId: comp?.id ?? null,
      };
      // Remove judges from localStorage when competition info is saved
      localStorage.removeItem("judges");
      if (!comp) {
        localStorage.setItem(
          "events",
          JSON.stringify({ byId: {}, allIds: [] })
        );
        localStorage.setItem("participants", JSON.stringify([]));
        localStorage.setItem("teams", JSON.stringify([]));
      }
      break;
    }

    case CREATE_COMPETITION: {
      const comp = action.payload || {};
      nextState = {
        ...state,
        list: comp?.id
          ? [
              comp,
              ...state.list.filter((c) => String(c.id) !== String(comp.id)),
            ]
          : state.list,
        currentCompetition: {
          ...comp,
          eventIds: Array.isArray(comp.eventIds) ? [...comp.eventIds] : [],
          participantIds: Array.isArray(comp.participantIds)
            ? [...comp.participantIds]
            : [],
          judgeIds: Array.isArray(comp.judgeIds) ? [...comp.judgeIds] : [],
          teamIds: Array.isArray(comp.teamIds) ? [...comp.teamIds] : [],
        },
      };
      // Remove judges from localStorage when competition info is saved
      localStorage.removeItem("judges");
      break;
    }

    case MODIFY_COMPETITION: {
      if (!state.currentCompetition) return state;
      const updated = { ...state.currentCompetition, ...action.payload };
      nextState = {
        ...state,
        currentCompetition: updated,
        list: state.list.map((c) =>
          String(c.id) === String(updated.id) ? { ...c, ...updated } : c
        ),
      };
      // Remove judges from localStorage when competition info is saved
      localStorage.removeItem("judges");
      break;
    }

    case ADD_EVENT: {
      if (!state.currentCompetition) return state;
      const eventId = action.payload.id;
      const eventIds = new Set(state.currentCompetition.eventIds || []);
      eventIds.add(eventId);
      nextState = {
        ...state,
        currentCompetition: {
          ...state.currentCompetition,
          eventIds: Array.from(eventIds),
        },
      };
      break;
    }

    case DELETE_EVENT: {
      if (!state.currentCompetition) return state;
      const eventIdToRemove = action.payload;
      const filtered = (state.currentCompetition.eventIds || []).filter(
        (id) => id !== eventIdToRemove
      );
      nextState = {
        ...state,
        currentCompetition: {
          ...state.currentCompetition,
          eventIds: filtered,
        },
      };
      break;
    }

    case DELETE_COMPETITION: {
      const id = action.payload?.competitionId;
      nextState = {
        ...state,
        currentCompetition: null,
        list: id
          ? state.list.filter((c) => String(c.id) !== String(id))
          : state.list,
      };
      localStorage.setItem("events", JSON.stringify({ byId: {}, allIds: [] }));
      localStorage.setItem("judges", JSON.stringify([]));
      localStorage.setItem("participants", JSON.stringify([]));
      localStorage.setItem("teams", JSON.stringify([]));
      break;
    }

    default:
      return state;
  }

  return nextState;
}
