import {
  listCompetitions as listCompetitionsApi,
  createCompetition as createCompetitionApi,
  updateCompetition as updateCompetitionApi,
  deleteCompetition as deleteCompetitionApi,
  getCompetitionById as getCompetitionByIdApi,
} from "../../services/competitionService";
import { setNotification } from "../notificationActions";
import {
  createCompetition as createCompetitionAction,
  modifyCompetition,
  deleteCompetition as deleteCompetitionAction,
  setCompetitions,
  setCurrentCompetition,
} from "../competitionActions";
import {
  loadEventsForCompetitionAsync,
} from "./eventAsyncActions";
import { clearEvents } from "../eventActions";
import { clearJudges } from "../judgeActions";
import { clearParticipants } from "../participantActions";
import { clearTeams } from "../teamActions";
import { setRules } from "../rulesActions"; 
import { loadRulesData } from "../thunk/rulesAsyncActions";
import i18n from "../../i18n";

export const createCompetitionAsync = (formData) => async (dispatch) => {
  try {
    const created = await createCompetitionApi(formData);
    const payload = { ...formData, ...created, id: created?.id ?? formData.id };
    dispatch(createCompetitionAction(payload));
    dispatch(setNotification({ message: i18n.t("notifications.competitionCreated"), stateType: "success" }));
  } catch (err) {
    console.error("createCompetitionAsync failed:", err);
    dispatch(setNotification({
      message: err?.response?.data?.error || i18n.t("notifications.failedCreateCompetition"),
      stateType: "error",
    }));
  }
};

export const updateCompetitionAsync = (id, updates) => async (dispatch) => {
  try {
    const updated = await updateCompetitionApi(id, updates);
    dispatch(modifyCompetition({ ...updates, id: updated?.id ?? id }));
    dispatch(setNotification({ message: i18n.t("notifications.competitionUpdated"), stateType: "success" }));
  } catch (err) {
    console.error("updateCompetitionAsync failed:", err);
    dispatch(setNotification({
      message: err?.response?.data?.error || i18n.t("notifications.failedUpdateCompetition"),
      stateType: "error",
    }));
  }
};

export const deleteCompetitionAsync = (id) => async (dispatch) => {
  try {
    await deleteCompetitionApi(id);
    dispatch(clearEvents());
    dispatch(clearJudges());
    dispatch(clearParticipants());
    dispatch(clearTeams());

    dispatch(deleteCompetitionAction(id));
    dispatch(setNotification({ message: i18n.t("notifications.competitionDeleted"), stateType: "success" }));
  } catch (err) {
    console.error("deleteCompetitionAsync failed:", err);
    dispatch(setNotification({
      message: err?.response?.data?.error || i18n.t("notifications.failedDeleteCompetition"),
      stateType: "error",
    }));
  }
};

export const listCompetitionsAsync = () => async (dispatch) => {
  try {
    const items = await listCompetitionsApi();
    //console.log("Fetched competitions:", items);
    dispatch(setCompetitions(items));
    dispatch(setNotification({ message: i18n.t("notifications.fetchedCompetitions"), stateType: "success" }));
  } catch (err) {
    console.error("Failed to fetch competitions:", err);
    dispatch(setNotification({
      message: err?.response?.data?.error || i18n.t("notifications.failedFetchCompetitions"),
      stateType: "error",
    }));
  }
};

export const selectCompetitionAsync = (id) => async (dispatch, getState) => {
  try {
    const { competition } = getState();
    const currentId = competition?.currentCompetition?.id;

    if (id && currentId && String(id) !== String(currentId)) {
      dispatch(clearEvents());
      dispatch(clearJudges());
      dispatch(clearParticipants());
      dispatch(clearTeams());
    }

    if (!id) {
      dispatch(setCurrentCompetition(null));
      return;
    }

    const comp = await getCompetitionByIdApi(id);
    dispatch(setCurrentCompetition(comp));
    dispatch(loadEventsForCompetitionAsync(id));
    if (comp?.ruleset) {          
      dispatch(setRules(comp.ruleset));
      dispatch(loadRulesData(comp.ruleset));
    }

  } catch (err) {
    console.error("Failed to fetch competition by id:", err);
    dispatch(setNotification({
      message: err?.response?.data?.error || i18n.t("notifications.failedLoadCompetition"),
      stateType: "error",
    }));
  }
};
