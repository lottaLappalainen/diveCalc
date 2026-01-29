import {
  SET_RESULTS,
  ADD_RESULT,
  UPDATE_RESULT,
  DELETE_RESULT,
  SET_LEADERBOARD,
  SET_PARTICIPANT_RESULTS,
  SET_COMPETITION_RESULTS,
  SET_TEAM_STANDINGS,
  SET_EVENT_STATISTICS,
  CLEAR_RESULTS,
  SET_RESULTS_LOADING,
  SET_RESULTS_ERROR,
} from "../actions/resultActions";

const initialState = {
  eventResults: {}, // { eventId: [results] }
  leaderboards: {}, // { eventId: [leaderboard] }
  participantResults: {}, // { participantId: [results] }
  competitionResults: {}, // { competitionId: [results] }
  teamStandings: {}, // { competitionId: [standings] }
  eventStatistics: {}, // { eventId: statistics }
  loading: false,
  error: null,
};

export default function resultReducer(state = initialState, action) {
  switch (action.type) {
    case SET_RESULTS:
      return {
        ...state,
        eventResults: {
          ...state.eventResults,
          [action.payload.eventId]: action.payload.results,
        },
      };

    case ADD_RESULT: {
      const { eventId, result } = action.payload;
      const currentResults = state.eventResults[eventId] || [];
      return {
        ...state,
        eventResults: {
          ...state.eventResults,
          [eventId]: [...currentResults, result],
        },
      };
    }

    case UPDATE_RESULT: {
      const { eventId, diverId, result } = action.payload;
      const currentResults = state.eventResults[eventId] || [];
      return {
        ...state,
        eventResults: {
          ...state.eventResults,
          [eventId]: currentResults.map((r) =>
            r.res_diver_id === parseInt(diverId) ? { ...r, ...result } : r
          ),
        },
      };
    }

    case DELETE_RESULT: {
      const { eventId, diverId } = action.payload;
      const currentResults = state.eventResults[eventId] || [];
      return {
        ...state,
        eventResults: {
          ...state.eventResults,
          [eventId]: currentResults.filter(
            (r) => r.res_diver_id !== parseInt(diverId)
          ),
        },
      };
    }

    case SET_LEADERBOARD:
      return {
        ...state,
        leaderboards: {
          ...state.leaderboards,
          [action.payload.eventId]: action.payload.leaderboard,
        },
      };

    case SET_PARTICIPANT_RESULTS:
      return {
        ...state,
        participantResults: {
          ...state.participantResults,
          [action.payload.participantId]: action.payload.results,
        },
      };

    case SET_COMPETITION_RESULTS:
      return {
        ...state,
        competitionResults: {
          ...state.competitionResults,
          [action.payload.competitionId]: action.payload.results,
        },
      };

    case SET_TEAM_STANDINGS:
      return {
        ...state,
        teamStandings: {
          ...state.teamStandings,
          [action.payload.competitionId]: action.payload.standings,
        },
      };

    case SET_EVENT_STATISTICS:
      return {
        ...state,
        eventStatistics: {
          ...state.eventStatistics,
          [action.payload.eventId]: action.payload.statistics,
        },
      };

    case CLEAR_RESULTS:
      return {
        ...initialState,
      };

    case SET_RESULTS_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case SET_RESULTS_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    default:
      return state;
  }
}
