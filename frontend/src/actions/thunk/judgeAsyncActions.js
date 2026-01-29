import {
  setJudges,
  addJudge as addJudgeAction,
  updateJudge as updateJudgeAction,
  deleteJudge as deleteJudgeAction,
} from "../judgeActions";
import {
  listJudges,
  createJudge,
  updateJudgeApi,
  deleteJudgeApi,
  listEventJudges,
  assignEventJudge,
  updateEventJudge,
  removeEventJudge,
  listJudgeEvents,
  saveEventJudgesBulk,
} from "../../services/judgeService";
import { setNotification } from "../notificationActions";
import { updateEvent } from "../eventActions";
import i18n from "../../i18n";

export const fetchJudgesAsync = () => async (dispatch, getState) => {
  try {
    const competitionId = getState()?.competition?.currentCompetition?.id ?? null;
    const judges = await listJudges(competitionId);
    dispatch(setJudges(judges));
    dispatch(setNotification({ message: i18n.t("notifications.fetchedJudges"), stateType: "success" }));
  } catch (err) {
    console.error("fetchJudgesAsync error:", err);
    dispatch(setNotification({ message: i18n.t("notifications.failedFetchJudges"), stateType: "error" }));
  }
};

export const createJudgeAsync = (judgeData) => async (dispatch) => {
  try {
    const created = await createJudge(judgeData);
    if (created) {
      dispatch(addJudgeAction(created));
      dispatch(setNotification({ message: i18n.t("notifications.judgeCreated"), stateType: "success" }));
    }
  } catch (err) {
    console.error("createJudgeAsync error:", err);
    dispatch(setNotification({ message: i18n.t("notifications.failedCreateJudge"), stateType: "error" }));
  }
};

export const updateJudgeAsync = (id, updates) => async (dispatch) => {
  try {
    const updated = await updateJudgeApi(id, updates);
    if (updated) {
      dispatch(updateJudgeAction(id, updated));
      dispatch(setNotification({ message: i18n.t("notifications.judgeUpdated"), stateType: "success" }));
    }
  } catch (err) {
    console.error("updateJudgeAsync error:", err);
    dispatch(setNotification({ message: i18n.t("notifications.failedUpdateJudge"), stateType: "error" }));
  }
};

export const deleteJudgeAsync = (id) => async (dispatch) => {
  try {
    const ok = await deleteJudgeApi(id);
    if (ok) {
      dispatch(deleteJudgeAction(id));
      dispatch(setNotification({ message: i18n.t("notifications.judgeDeleted"), stateType: "success" }));
    }
  } catch (err) {
    console.error("deleteJudgeAsync error:", err);
    dispatch(setNotification({ message: i18n.t("notifications.failedDeleteJudge"), stateType: "error" }));
  }
};

// --- Event assignments ---
export const fetchEventJudgesAsync = (eventId) => async (dispatch, getState) => {
  try {
    const judges = await listEventJudges(eventId);
    dispatch(updateEvent(eventId, { judges }));
    dispatch(setNotification({ message: i18n.t("notifications.fetchedEventJudges"), stateType: "success" }));
  } catch (err) {
    console.error("fetchEventJudgesAsync error:", err);
    dispatch(setNotification({ message: i18n.t("notifications.failedLoadEventJudges"), stateType: "error" }));
  }
};

export const fetchJudgeEventsAsync = (judgeId) => async (dispatch, getState) => {
  try {
    const events = await listJudgeEvents(judgeId);

    // Group returned rows by eventId
    const byEvent = events.reduce((acc, row) => {
      if (!acc[row.eventId]) acc[row.eventId] = [];
      acc[row.eventId].push(row);
      return acc;
    }, {});

    // Look at current events state
    const state = getState();
    const eventsById = state.events?.byId || {};

    Object.entries(byEvent).forEach(([eventId, judgeAssignments]) => {
      const existingEvent = eventsById[eventId];
      if (!existingEvent) {
        // If we don't have this event in the store yet, we can skip it for now
        return;
      }

      const existingJudges = existingEvent.judges || [];

      // Remove previous entries for this judge from the event
      const withoutThisJudge = existingJudges.filter(
        (j) => String(j.judgeId) !== String(judgeId)
      );

      // Add the new assignments for this judge
      const mergedJudges = [...withoutThisJudge, ...judgeAssignments];

      // console.log(
      //   "Updating event in store with merged judges:",
      //   eventId,
      //   mergedJudges
      // );

      dispatch(
        updateEvent(eventId, {
          judges: mergedJudges,
        })
      );
    });

    dispatch(
      setNotification({
        message: i18n.t("notifications.fetchedJudgeEvents"),
        stateType: "success",
      })
    );
  } catch (err) {
    console.error("fetchJudgeEventsAsync error:", err);
    dispatch(
      setNotification({
        message: i18n.t("notifications.failedLoadJudgeEvents"),
        stateType: "error",
      })
    );
  }
};

export const assignJudgeToEventAsync =
  (eventId, { competitionId, judgeId, seatNumber = null, role = null, isHeadJudge = false }) =>
  async (dispatch) => {
    try {
      const judges = await assignEventJudge(eventId, {
        competitionId,
        judgeId,
        seatNumber,
        role,
        isHeadJudge,
      });
      dispatch(updateEvent(eventId, { judges }));
      dispatch(setNotification({ message: i18n.t("notifications.judgeAssignedToEvent"), stateType: "success" }));
      return judges;
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        (err?.message?.includes("409") ? i18n.t("notifications.seatOrJudgeTaken") : i18n.t("notifications.failedAssignJudgeToEvent"));
      dispatch(setNotification({ message: msg, stateType: "error" }));
      throw err;
    }
  };

export const updateEventJudgeAsync =
  (eventId, assignmentId, updates) => async (dispatch) => {
    try {
      const updated = await updateEventJudge(eventId, assignmentId, updates);
      dispatch(updateEvent(eventId, { judges: updated }));
      dispatch(setNotification({ message: i18n.t("notifications.assignmentUpdated"), stateType: "success" }));
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        (err?.message?.includes("409") ? i18n.t("notifications.seatOrJudgeTaken") : i18n.t("notifications.failedUpdateAssignment"));
      dispatch(setNotification({ message: msg, stateType: "error" }));
    }
  };

export const removeEventJudgeAsync = (eventId, assignmentId) => async (dispatch) => {
  try {
    const judges = await removeEventJudge(eventId, assignmentId);
    dispatch(updateEvent(eventId, { judges }));
    dispatch(setNotification({ message: i18n.t("notifications.assignmentRemoved"), stateType: "success" }));
  } catch (err) {
    console.error("removeEventJudgeAsync error:", err);
    dispatch(setNotification({ message: i18n.t("notifications.failedRemoveAssignment"), stateType: "error" }));
  }
};

export const setEventJudgesBulkAsync =
  (eventId, competitionId, judges) => async (dispatch) => {
    try {
      const panel = await saveEventJudgesBulk(eventId, competitionId, judges);
      dispatch(updateEvent(eventId, { judges: panel }));
      dispatch(
        setNotification({
          message: i18n.t("notifications.savedEventJudgesBulk"),
          stateType: "success",
        })
      );
    } catch (err) {
      console.error("setEventJudgesBulkAsync error:", err);
      const msg =
        err?.response?.data?.error ||
        i18n.t("notifications.failedSaveEventJudgesBulk");
      dispatch(setNotification({ message: msg, stateType: "error" }));
      throw err;
    }
  };
