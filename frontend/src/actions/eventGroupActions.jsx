import { makeId } from "../utils/id";

export const SET_EVENT_GROUPS = "SET_EVENT_GROUPS";
export const ADD_GROUP = "ADD_GROUP";
export const UPDATE_GROUP = "UPDATE_GROUP";
export const DELETE_GROUP = "DELETE_GROUP";
export const ADD_EVENT_TO_GROUP = "ADD_EVENT_TO_GROUP";
export const REMOVE_EVENT_FROM_GROUP = "REMOVE_EVENT_FROM_GROUP";
export const CLEAR_EVENT_GROUPS = "CLEAR_EVENT_GROUPS";

export const setEventGroups = (groups = []) => ({
  type: SET_EVENT_GROUPS,
  payload: groups,
});

export const clearEventGroups = () => ({
  type: CLEAR_EVENT_GROUPS,
});

// groupData: { name, eventIds? } ; competitionId: string
export const addGroup = (groupData = {}, competitionId) => {
  const id = groupData.id || makeId("group_");
  return {
    type: ADD_GROUP,
    payload: {
      id,
      name: groupData.name?.trim() || "New Group",
      competitionId,
      eventIds: Array.isArray(groupData.eventIds) ? [...groupData.eventIds] : [],
      createdAt: new Date().toISOString(),
    },
  };
};

export const updateGroup = (groupId, updates) => ({
  type: UPDATE_GROUP,
  payload: { groupId, updates },
});

export const deleteGroup = (groupId) => ({
  type: DELETE_GROUP,
  payload: groupId,
});

export const addEventToGroup = (groupId, eventId) => ({
  type: ADD_EVENT_TO_GROUP,
  payload: { groupId, eventId },
});

export const removeEventFromGroup = (groupId, eventId) => ({
  type: REMOVE_EVENT_FROM_GROUP,
  payload: { groupId, eventId },
});
