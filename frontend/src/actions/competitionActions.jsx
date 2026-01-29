import { makeId } from "../utils/id";

export const CREATE_COMPETITION = "CREATE_COMPETITION";
export const MODIFY_COMPETITION = "MODIFY_COMPETITION";
export const DELETE_COMPETITION = "DELETE_COMPETITION";
export const SET_COMPETITIONS = "SET_COMPETITIONS";
export const SET_CURRENT_COMPETITION = "SET_CURRENT_COMPETITION";

export const setCompetitions = (items = []) => ({
  type: SET_COMPETITIONS,
  payload: items,
});

export const setCurrentCompetition = (compOrNull) => ({
  type: SET_CURRENT_COMPETITION,
  payload: compOrNull,
});

export const createCompetition = (competitionData = {}) => {
  const id = competitionData.id || makeId("comp_");
  
  const eventIds =
    competitionData.eventIds ||
    (Array.isArray(competitionData.events)
      ? competitionData.events.map((e) => e.id)
      : []);

  return {
    type: CREATE_COMPETITION,
    payload: {
      id,
      name: competitionData.name || "Untitled Competition",
      location: competitionData.location || "",
      date: competitionData.date || new Date().toISOString().split("T")[0],
      eventIds,
      participantIds: competitionData.participantIds || [],
      judgeIds: competitionData.judgeIds || [],
      teamIds: competitionData.teamIds || [],
      ...competitionData,
    },
  };
};

export const modifyCompetition = (updatedFields = {}) => ({
  type: MODIFY_COMPETITION,
  payload: updatedFields,
});

export const deleteCompetition = (competitionId) => ({
  type: DELETE_COMPETITION,
  payload: { competitionId },
});