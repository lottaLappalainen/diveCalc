import { makeId } from "../utils/id";

export const ADD_TEAM = "ADD_TEAM";
export const UPDATE_TEAM = "UPDATE_TEAM";
export const DELETE_TEAM = "DELETE_TEAM";
export const CLEAR_TEAMS = "CLEAR_TEAMS";
export const SET_TEAMS = "SET_TEAMS";

export const addTeam = (teamData = {}, competitionId) => {
  const id = teamData.id || makeId("team_");
  return { type: ADD_TEAM, payload: { ...teamData, id, competitionId } };
};

export const updateTeam = (teamId, updates = {}) => ({
  type: UPDATE_TEAM,
  payload: { teamId, updates },
});

export const deleteTeam = (teamId) => ({
  type: DELETE_TEAM,
  payload: teamId,
});

export const clearTeams = () => ({
  type: CLEAR_TEAMS,
});

export const setTeams = (teams = []) => ({ 
  type: SET_TEAMS,
  payload: teams,
});
