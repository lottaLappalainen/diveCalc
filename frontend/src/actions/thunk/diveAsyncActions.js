import { setNotification } from "../notificationActions";
import {
  setDiverDives,
  clearDiverDives,
} from "../diveActions";
import {
  fetchDivesForDiver,
  saveDivesForDiver,
  deleteDivesForDiver,
} from "../../services/diveService";
import i18n from "../../i18n";

/**
 * Load dives for a single diver in an event from backend.
 */
export const loadDivesForDiverAsync = (eventId, participantId) => async (dispatch) => {
  try {
    const dives = await fetchDivesForDiver(eventId, participantId);
    dispatch(setDiverDives(eventId, participantId, dives));

    dispatch(
      setNotification({
        message: i18n.t("notifications.fetchedDives"),
        stateType: "success",
      })
    );
  } catch (err) {
    console.error("Failed to load dives:", err);
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedFetchDives"),
        stateType: "error",
      })
    );
  }
};

/**
 * Save (replace) dives for a diver in an event.
 * Expects dives with dive* fields (diveNumber, diveCode, diveHeight, diveDifficulty, …).
 */
export const saveDivesForDiverAsync = (eventId, participantId, dives) => async (dispatch) => {
  try {
    const saved = await saveDivesForDiver(eventId, participantId, dives);
    dispatch(setDiverDives(eventId, participantId, saved));

    // dispatch(
    //   setNotification({
    //     message: i18n.t("notifications.divesSaved"),
    //     stateType: "success",
    //   })
    // );

    return saved;
  } catch (err) {
    console.error("Failed to save dives:", err);
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedSaveDives"),
        stateType: "error",
      })
    );
    throw err;
  }
};

/**
 * Delete all dives for a diver in an event.
 */
export const deleteDivesForDiverAsync = (eventId, participantId) => async (dispatch) => {
  try {
    await deleteDivesForDiver(eventId, participantId);
    dispatch(clearDiverDives(eventId, participantId));

    dispatch(
      setNotification({
        message: i18n.t("notifications.deletedDives"),
        stateType: "success",
      })
    );
  } catch (err) {
    console.error("Failed to delete dives:", err);
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedDeleteDives"),
        stateType: "error",
      })
    );
  }
};
