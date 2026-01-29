export const SET_RULES = "SET_RULES";
export const SET_RULES_DATA = "SET_RULES_DATA";
export const SET_AVAILABLE_RULES = "SET_AVAILABLE_RULES";

export const setRules = (rules) => ({
  type: SET_RULES,
  payload: rules,
});

export const setRulesData = (data) => ({
  type: SET_RULES_DATA,
  payload: data,
});

export const setAvailableRules = (rules) => ({
  type: SET_AVAILABLE_RULES,
  payload: rules,
});
