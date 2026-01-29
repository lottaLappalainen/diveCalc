import { setRulesData, setAvailableRules, setRules } from "../../actions/rulesActions";
import { setNotification } from "../notificationActions";
import {
  fetchRulesData,
  updateRulesData,
  createRulesData,
  deleteRulesData,
  fetchAvailableRulesets,
} from "../../services/ruleService";
import i18n from "../../i18n";

/**
 * Small helper: sleep(ms)
 */
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

/**
 * Loads the list of available ruleset keys (filenames/ids) and dispatches them.
 */
export const loadAvailableRulesets = () => async (dispatch) => {
  try {
    const ruleKeys = await fetchAvailableRulesets();
    dispatch(setAvailableRules(ruleKeys || []));
  } catch (err) {
    console.error("Failed to load available rulesets:", err);
    dispatch(
      setNotification({
        message: i18n.t("rules.failedFetchRulesets"),
        stateType: "error",
      })
    );
  }
};

/**
 * Load rules data with a small retry loop — helpful when a ruleset was just created
 * and the filesystem might need a tick to become visible (transient).
 */
export const loadRulesData = (ruleset) => async (dispatch) => {
  try {
    if (!ruleset) {
      dispatch(setRulesData(null));
      return;
    }

    const maxAttempts = 4;
    let attempt = 0;
    let lastErr = null;
    while (attempt < maxAttempts) {
      try {
        const data = await fetchRulesData(ruleset);
        dispatch(setRulesData(data));
        return;
      } catch (err) {
        lastErr = err;
        attempt += 1;
        await sleep(120 * attempt);
      }
    }

    console.error("Failed to fetch rules after retries:", lastErr);
    dispatch(
      setNotification({
        message: i18n.t("rules.failedFetchRules"),
        stateType: "error",
      })
    );
  } catch (err) {
    console.error("Unexpected error in loadRulesData:", err);
    dispatch(
      setNotification({
        message: i18n.t("rules.failedFetchRules"),
        stateType: "error",
      })
    );
  }
};

export const saveRulesData = (ruleset, updatedData) => async (dispatch) => {
  try {
    await updateRulesData(ruleset, updatedData);
    dispatch(setRulesData(updatedData));
    dispatch(
      setNotification({
        message: i18n.t("rules.saveSuccess"),
        stateType: "success",
      })
    );
  } catch (err) {
    console.error("Failed to update rules:", err);
    dispatch(
      setNotification({
        message: i18n.t("rules.saveFail"),
        stateType: "error",
      })
    );
  }
};

export const createNewRuleset = (name, baseRuleset = null) => async (dispatch) => {
  try {
    let rulesetData = {};
    if (baseRuleset) {
      try {
        rulesetData = await fetchRulesData(baseRuleset);
      } catch (e) {
        console.warn("Base ruleset fetch failed, creating empty:", e);
        rulesetData = {};
      }
    }
    await createRulesData(name, rulesetData);

    await dispatch(loadAvailableRulesets());

    dispatch(setRules(name));

    await dispatch(loadRulesData(name));

    dispatch(
      setNotification({
        message: i18n.t("rules.createSuccess"),
        stateType: "success",
      })
    );
  } catch (err) {
    console.error("Failed to create ruleset:", err);
    dispatch(
      setNotification({
        message: i18n.t("rules.createFail"),
        stateType: "error",
      })
    );
    throw err;
  }
};

export const deleteRuleset = (ruleset) => async (dispatch) => {
  try {
    await deleteRulesData(ruleset);

    await dispatch(loadAvailableRulesets());

    dispatch(setRules(null));
    dispatch(setRulesData(null));

    dispatch(
      setNotification({
        message: i18n.t("rules.deleteSuccess"),
        stateType: "success",
      })
    );
  } catch (err) {
    console.error("Failed to delete ruleset:", err);
    dispatch(
      setNotification({
        message: i18n.t("rules.deleteFail"),
        stateType: "error",
      })
    );
  }
};
