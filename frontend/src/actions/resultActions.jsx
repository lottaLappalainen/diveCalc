import resultService from "../services/resultService";

// Action types
export const SET_RESULTS = "SET_RESULTS";
export const ADD_RESULT = "ADD_RESULT";
export const UPDATE_RESULT = "UPDATE_RESULT";
export const DELETE_RESULT = "DELETE_RESULT";
export const SET_LEADERBOARD = "SET_LEADERBOARD";
export const SET_PARTICIPANT_RESULTS = "SET_PARTICIPANT_RESULTS";
export const SET_COMPETITION_RESULTS = "SET_COMPETITION_RESULTS";
export const SET_TEAM_STANDINGS = "SET_TEAM_STANDINGS";
export const SET_EVENT_STATISTICS = "SET_EVENT_STATISTICS";
export const CLEAR_RESULTS = "CLEAR_RESULTS";
export const SET_RESULTS_LOADING = "SET_RESULTS_LOADING";
export const SET_RESULTS_ERROR = "SET_RESULTS_ERROR";

// Action creators
export const setResults = (eventId, results) => ({
  type: SET_RESULTS,
  payload: { eventId, results },
});

export const addResult = (eventId, result) => ({
  type: ADD_RESULT,
  payload: { eventId, result },
});

export const updateResult = (eventId, diverId, result) => ({
  type: UPDATE_RESULT,
  payload: { eventId, diverId, result },
});

export const deleteResult = (eventId, diverId) => ({
  type: DELETE_RESULT,
  payload: { eventId, diverId },
});

export const setLeaderboard = (eventId, leaderboard) => ({
  type: SET_LEADERBOARD,
  payload: { eventId, leaderboard },
});

export const setParticipantResults = (participantId, results) => ({
  type: SET_PARTICIPANT_RESULTS,
  payload: { participantId, results },
});

export const setCompetitionResults = (competitionId, results) => ({
  type: SET_COMPETITION_RESULTS,
  payload: { competitionId, results },
});

export const setTeamStandings = (competitionId, standings) => ({
  type: SET_TEAM_STANDINGS,
  payload: { competitionId, standings },
});

export const setEventStatistics = (eventId, statistics) => ({
  type: SET_EVENT_STATISTICS,
  payload: { eventId, statistics },
});

export const clearResults = () => ({
  type: CLEAR_RESULTS,
});

export const setResultsLoading = (loading) => ({
  type: SET_RESULTS_LOADING,
  payload: loading,
});

export const setResultsError = (error) => ({
  type: SET_RESULTS_ERROR,
  payload: error,
});

// Thunk actions
export const fetchEventResults = (eventId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const results = await resultService.getEventResults(eventId);
    dispatch(setResults(eventId, results));
  } catch (error) {
    dispatch(setResultsError(error.message));
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const submitResult = (eventId, resultData) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const result = await resultService.submitResult(eventId, resultData);
    dispatch(addResult(eventId, result));
    return result;
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const updateResultAction =
  (eventId, diverId, resultData) => async (dispatch) => {
    dispatch(setResultsLoading(true));
    dispatch(setResultsError(null));

    try {
      const result = await resultService.updateResult(
        eventId,
        diverId,
        resultData
      );
      dispatch(updateResult(eventId, diverId, result));
      return result;
    } catch (error) {
      dispatch(setResultsError(error.message));
      throw error;
    } finally {
      dispatch(setResultsLoading(false));
    }
  };

export const deleteResultAction = (eventId, diverId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    await resultService.deleteResult(eventId, diverId);
    dispatch(deleteResult(eventId, diverId));
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const fetchEventLeaderboard = (eventId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const leaderboard = await resultService.getEventLeaderboard(eventId);
    dispatch(setLeaderboard(eventId, leaderboard));
    return leaderboard;
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const fetchParticipantResults = (participantId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const results = await resultService.getParticipantResults(participantId);
    dispatch(setParticipantResults(participantId, results));
    return results;
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const fetchCompetitionResults = (competitionId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const results = await resultService.getCompetitionResults(competitionId);
    dispatch(setCompetitionResults(competitionId, results));
    return results;
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const fetchTeamStandings = (competitionId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const standings = await resultService.getTeamStandings(competitionId);
    dispatch(setTeamStandings(competitionId, standings));
    return standings;
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const fetchEventStatistics = (eventId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const statistics = await resultService.getEventStatistics(eventId);
    dispatch(setEventStatistics(eventId, statistics));
    return statistics;
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const bulkSubmitResults =
  (eventId, resultsArray) => async (dispatch) => {
    dispatch(setResultsLoading(true));
    dispatch(setResultsError(null));

    try {
      const results = await resultService.bulkSubmitResults(
        eventId,
        resultsArray
      );
      // Refresh event results after bulk submit
      dispatch(fetchEventResults(eventId));
      return results;
    } catch (error) {
      dispatch(setResultsError(error.message));
      throw error;
    } finally {
      dispatch(setResultsLoading(false));
    }
  };

export const clearEventResults = (eventId) => async (dispatch) => {
  dispatch(setResultsLoading(true));
  dispatch(setResultsError(null));

  try {
    const response = await resultService.clearEventResults(eventId);
    // Clear results from state
    dispatch(setResults(eventId, []));
    return response;
  } catch (error) {
    dispatch(setResultsError(error.message));
    throw error;
  } finally {
    dispatch(setResultsLoading(false));
  }
};

export const checkResultsExist = (eventId) => async (dispatch) => {
  try {
    const exists = await resultService.hasResults(eventId);
    return exists;
  } catch (error) {
    dispatch(setResultsError(error.message));
    return false;
  }
};
