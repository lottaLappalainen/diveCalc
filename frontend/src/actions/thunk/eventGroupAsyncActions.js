import i18n from "../../i18n";
import {
  setEventGroups,
  addGroup,
  updateGroup,
  deleteGroup,
} from "../eventGroupActions";
import { setNotification } from "../notificationActions";

import {
  listEventGroupsByCompetition,
  getEventGroupById as apiGetGroup,
  createEventGroup as apiCreateGroup,
  updateEventGroup as apiUpdateGroup,
  deleteEventGroup as apiDeleteGroup,
  addEventToGroup as apiAddEventToGroup,
  removeEventFromGroup as apiRemoveEventFromGroup,
} from "../../services/eventGroupService";

/**
 * Load all groups for a competition, replace local state.
 */
export const fetchEventGroupsAsync = (competitionId) => async (dispatch) => {
  try {
    const groups = await listEventGroupsByCompetition(competitionId);
    dispatch(setEventGroups(groups));
    dispatch(
      setNotification({
        message: i18n.t("notifications.fetchedEventGroups"),
        stateType: "success",
      })
    );
    return groups;
  } catch (error) {
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedFetchEventGroups"),
        stateType: "error",
      })
    );
  }
};

/**
 * Fetch a single group by id; if already in store, return it.
 * Otherwise, fetch from API and add to store.
 */
export const fetchEventGroupAsync = (id) => async (dispatch, getState) => {
  //const existing = getState()?.eventGroups?.byId?.[String(id)];
  const existing = getState()?.eventGroups?.byId?.[id];
  if (existing) {
    dispatch(
      setNotification({
        message: i18n.t("notifications.fetchedEventGroup"),
        stateType: "success",
      })
    );
    return existing;
  }
  try {
    const group = await apiGetGroup(id);
    if (group) {
      dispatch(addGroup(group, group.competitionId));
      dispatch(
        setNotification({
          message: i18n.t("notifications.fetchedEventGroup"),
          stateType: "success",
        })
      );
    }
    return group;
  } catch (error) {
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedFetchEventGroup"),
        stateType: "error",
      })
    );
  }
};

/**
 * Create group -> add to store using server response.
 * Accepts: { competitionId, name, description?, eventIds? }
 */
export const createEventGroupAsync =
  ({ competitionId, name, description = "", eventIds = [] }) =>
  async (dispatch) => {
    try {
      const created = await apiCreateGroup({ competitionId, name, description, eventIds });
      dispatch(addGroup(created, created.competitionId));
      dispatch(
        setNotification({
          message: i18n.t("eventGroups.created"),
          stateType: "success",
        })
      );
      return created;
    } catch (error) {
      dispatch(
        setNotification({
          message: i18n.t("notifications.failedCreateEventGroup"),
          stateType: "error",
        })
      );
    }
  };

/**
 * Update group meta -> update local with server payload.
 */
export const updateEventGroupAsync = (id, { name, description }) => async (dispatch) => {
  try {
    const updated = await apiUpdateGroup(id, { name, description });
    dispatch(updateGroup(updated.id, updated));
    dispatch(
      setNotification({
        message: i18n.t("eventGroups.updated"),
        stateType: "success",
      })
    );
    return updated;
  } catch (error) {
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedUpdateEventGroup"),
        stateType: "error",
      })
    );
  }
};

/**
 * Delete group -> remove from store.
 */
export const deleteEventGroupAsync = (id) => async (dispatch) => {
  try {
    await apiDeleteGroup(id);
    dispatch(deleteGroup(id));
    dispatch(
      setNotification({
        message: i18n.t("eventGroups.deleted"),
        stateType: "success",
      })
    );
  } catch (error) {
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedDeleteEventGroup"),
        stateType: "error",
      })
    );
  }
};

/**
 * Add (or move) an event into a group -> server returns updated group.
 * We merge the returned group into local state via updateGroup.
 */
export const addEventToGroupAsync = (groupId, eventId) => async (dispatch) => {
  try {
    const updated = await apiAddEventToGroup(groupId, eventId);
    dispatch(updateGroup(updated.id, updated));
    dispatch(
      setNotification({
        message: i18n.t("notifications.eventAddedToGroup"),
        stateType: "success",
      })
    );
    return updated;
  } catch (error) {
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedAddEventToGroup"),
        stateType: "error",
      })
    );
  }
};

/**
 * Remove event from a group -> server returns updated group.
 */
export const removeEventFromGroupAsync = (groupId, eventId) => async (dispatch) => {
  try {
    const updated = await apiRemoveEventFromGroup(groupId, eventId);
    dispatch(updateGroup(updated.id, updated));
    dispatch(
      setNotification({
        message: i18n.t("notifications.eventRemovedFromGroup"),
        stateType: "success",
      })
    );
    return updated;
  } catch (error) {
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedRemoveEventFromGroup"),
        stateType: "error",
      })
    );
  }
};
