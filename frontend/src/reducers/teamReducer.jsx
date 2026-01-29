import { CLEAR_EVENTS } from "../actions/eventActions";
import { DELETE_COMPETITION, SET_CURRENT_COMPETITION } from "../actions/competitionActions";
import { ADD_TEAM, UPDATE_TEAM, DELETE_TEAM, SET_TEAMS } from "../actions/teamActions";

const initialState = { teams: [] };

export default function teamReducer(state = initialState, action) {
  switch (action.type) {
    case SET_CURRENT_COMPETITION:
    case DELETE_COMPETITION:
    case CLEAR_EVENTS: {
      //localStorage.setItem("teams", JSON.stringify([]));
      return { teams: [] };
    }
    case SET_TEAMS:
      return { ...state, teams: action.payload };

    case ADD_TEAM:
      return { ...state, teams: [...state.teams, action.payload] };

    case UPDATE_TEAM: {
      const { teamId, updates } = action.payload;
      return {
        ...state,
        teams: state.teams.map((t) =>
          t.id === teamId ? { ...t, ...updates } : t
        ),
      };
    }

    case DELETE_TEAM:
      return {
        ...state,
        teams: state.teams.filter((t) => t.id !== action.payload),
      };

    default:
      return state;
  }
}
