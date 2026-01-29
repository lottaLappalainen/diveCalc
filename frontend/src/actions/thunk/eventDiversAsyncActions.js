import { setNotification } from "../notificationActions";
import { updateEvent } from "../eventActions";
import {
  listEventDivers,
  addEventDiver,
  removeEventDiver,
  reorderEventDivers,
  getDiversByParticipantId,
} from "../../services/eventDiversService";
import i18n from "../../i18n";

export const loadEventDiversAsync = (eventId) => async (dispatch) => {
  try {
    const divers = await listEventDivers(eventId);
    dispatch(updateEvent(eventId, { divers }));
    dispatch(setNotification({ message: i18n.t("notifications.fetchedEventDivers"), stateType: "success" }));
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedFetchEventDivers"), stateType: "error" }));
  }
};

export const fetchDiversByParticipantAsync = (participantId) => async (dispatch, getState) => {
  try {
    const events = await getDiversByParticipantId(participantId);

    // Group by eventId
    const byEvent = events.reduce((acc, row) => {
      if (!acc[row.eventId]) acc[row.eventId] = [];
      acc[row.eventId].push(row);
      return acc;
    }, {});

    const state = getState();
    const eventsById = state.events?.byId || {};

    Object.entries(byEvent).forEach(([eventId, diversForEvent]) => {
      const existingEvent = eventsById[eventId];
      if (!existingEvent) {
        // If we don't yet have this event in the store, you can skip for now
        return;
      }

      const existingDivers = existingEvent.divers || [];

      // Remove *old* entries for this participant from that event
      const withoutThisParticipant = existingDivers.filter(
        (d) => String(d.participantId) !== String(participantId)
      );

      // Add the freshly fetched divers for this participant
      const mergedDivers = [...withoutThisParticipant, ...diversForEvent];

      dispatch(
        updateEvent(eventId, {
          divers: mergedDivers,
        })
      );
    });

    dispatch(
      setNotification({
        message: i18n.t("notifications.fetchedDiversByParticipant"),
        stateType: "success",
      })
    );
  } catch (error) {
    console.error("fetchDiversByParticipantAsync error:", error);
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedFetchDiversByParticipant"),
        stateType: "error",
      })
    );
  }
};

export const addDiverToEventAsync = (eventId, participantId) => async (dispatch) => {
  try {
    const divers = await addEventDiver(eventId, participantId);
    dispatch(updateEvent(eventId, { divers }));
    dispatch(setNotification({ message: i18n.t("notifications.addedDiverToEvent"), stateType: "success" }));
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedAddDiverToEvent"), stateType: "error" }));
  }
};

export const removeDiverFromEventAsync = (eventId, participantId) => async (dispatch) => {
  try {
    const divers = await removeEventDiver(eventId, participantId);
    dispatch(updateEvent(eventId, { divers }));
    dispatch(setNotification({ message: i18n.t("notifications.removedDiverFromEvent"), stateType: "success" }));
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedRemoveDiverFromEvent"), stateType: "error" }));
  }
};

export const randomizeEventDiversAsync = (eventId) => async (dispatch, getState) => {
  const state = getState();
  const divers = state.events?.byId?.[eventId]?.divers ?? [];
  if (divers.length <= 1) {
    dispatch(setNotification({ message: i18n.t("notifications.notEnoughDiversToRandomize"), stateType: "error" }));
    return;
  }
  const shuffledIds = divers
    .map(d => d.id)
    .map(v => [Math.random(), v])
    .sort((a,b) => a[0]-b[0])
    .map(([,v]) => v);

  try {
    const updated = await reorderEventDivers(eventId, shuffledIds);
    dispatch(updateEvent(eventId, { divers: updated }));
    dispatch(setNotification({ message: i18n.t("notifications.orderRandomizedEventDivers"), stateType: "success" }));
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedRandomizeEventDivers"), stateType: "error" }));
  }
};
