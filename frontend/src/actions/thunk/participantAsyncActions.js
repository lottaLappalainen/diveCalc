import {
  addParticipant,
  updateParticipant,
  deleteParticipant,
  setParticipants
} from "../participantActions";
import {
  listParticipants,
  getParticipant,
  createParticipant,
  updateParticipantApi,
  deleteParticipantApi,
  importParticipants,
} from "../../services/participantService";
import { setNotification } from "../notificationActions";
import i18n from "../../i18n";

export const fetchParticipantsAsync = (params) => async (dispatch, getState) => {
  try {
    const competitionId = getState()?.competition?.currentCompetition?.id ?? null;
    const items = await listParticipants({ ...params, competitionId });
    dispatch(setParticipants(items));
    dispatch(setNotification({ message: i18n.t("notifications.fetchedParticipants"), stateType: "success" }));
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedFetchParticipants"), stateType: "error" }));
  }
};

export const fetchParticipantAsync = (id) => async (dispatch, getState) => {
  const existing = getState()?.participants?.participants?.find((p) => String(p.id) === String(id));
  if (existing){
    dispatch(setNotification({ message: i18n.t("notifications.fetchedParticipant"), stateType: "success" }));
    return existing;
  } 
  try {
    const item = await getParticipant(id);
    if (item) {
      dispatch(addParticipant(item));
      dispatch(setNotification({ message: i18n.t("notifications.fetchedParticipant"), stateType: "success" }));
    }
    return item;
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedFetchParticipant"), stateType: "error" }));
  }
};

export const createParticipantAsync = (data) => async (dispatch, getState) => {
  try {
    const competitionId = getState()?.competition?.currentCompetition?.id ?? null;
    const created = await createParticipant({ ...data, competitionId });
    dispatch(addParticipant(created));
    dispatch(setNotification({ message: i18n.t("participants.added"), stateType: "success" }));
    return created;
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedCreateParticipant"), stateType: "error" }));
  }
};

export const updateParticipantAsync = (id, updates) => async (dispatch) => {
  try {
    const updated = await updateParticipantApi(id, updates);
    dispatch(updateParticipant(id, updated));
    dispatch(setNotification({ message: i18n.t("participants.updated"), stateType: "success" }));
    return updated;
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedUpdateParticipant"), stateType: "error" }));
  }
};

export const deleteParticipantAsync = (id) => async (dispatch) => {
  try {
    await deleteParticipantApi(id);
    dispatch(deleteParticipant(id));
    dispatch(setNotification({ message: i18n.t("participants.deleted"), stateType: "success" }));
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedDeleteParticipant"), stateType: "error" }));
  }
};

export const importParticipantsAsync = (rows = []) => async (dispatch, getState) => {
  try {
    const competitionId = getState()?.competition?.currentCompetition?.id ?? null;
    const rowsWithCompetition = rows.map(row => ({ ...row, competitionId }));
    const created = await importParticipants(rowsWithCompetition);
    // Replace list to match DB truth
    dispatch(setParticipants(created));
    dispatch(setNotification({ message: i18n.t("notifications.importedParticipantData"), stateType: "success" }));
    return created;
  } catch (error) {
    dispatch(setNotification({ message: i18n.t("notifications.failedImportParticipantData"), stateType: "error" }));
  }
};
