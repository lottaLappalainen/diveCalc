import api from "./axios";

const resultService = {
  // Get all results for an event
  getEventResults: async (eventId) => {
    const response = await api.get(`/results/${eventId}`);
    return response.data;
  },

  // Submit a single result
  submitResult: async (eventId, resultData) => {
    const response = await api.post(`/results/${eventId}`, resultData);
    return response.data;
  },

  // Update a diver's result
  updateResult: async (eventId, diverId, resultData) => {
    const response = await api.put(
      `/results/${eventId}/${diverId}`,
      resultData
    );
    return response.data;
  },

  // Delete a diver's result
  deleteResult: async (eventId, diverId) => {
    await api.delete(`/results/${eventId}/${diverId}`);
  },

  // Get event leaderboard/rankings
  getEventLeaderboard: async (eventId) => {
    const response = await api.get(`/results/${eventId}/leaderboard`);
    return response.data;
  },

  // Get results for a specific participant across all events
  getParticipantResults: async (participantId) => {
    const response = await api.get(`/results/participant/${participantId}`);
    return response.data;
  },

  // Get competition-wide results
  getCompetitionResults: async (competitionId) => {
    const response = await api.get(`/results/competition/${competitionId}`);
    return response.data;
  },

  // Get team standings for a competition
  getTeamStandings: async (competitionId) => {
    const response = await api.get(
      `/results/competition/${competitionId}/teams`
    );
    return response.data;
  },

  // Get event statistics
  getEventStatistics: async (eventId) => {
    const response = await api.get(`/results/${eventId}/statistics`);
    return response.data;
  },

  // Bulk submit results
  bulkSubmitResults: async (eventId, resultsArray) => {
    const response = await api.post(`/results/${eventId}/bulk`, {
      results: resultsArray,
    });
    return response.data;
  },

  // Check if results exist for an event
  hasResults: async (eventId) => {
    const response = await api.get(`/results/${eventId}/exists`);
    return response.data.exists;
  },

  // Get a specific participant's result for an event
  getParticipantEventResult: async (eventId, participantId) => {
    try {
      const response = await api.get(
        `/results/${eventId}/participant/${participantId}`
      );
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null; // Result not found
      }
      throw error;
    }
  },

  // Clear all results for an event
  clearEventResults: async (eventId) => {
    const response = await api.delete(`/results/${eventId}`);
    return response.data;
  },
};

export default resultService;
