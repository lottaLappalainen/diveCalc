import API from "./axios";

export const fetchRulesData = async (ruleset) => {
  const { data } = await API.get(`/api/rules/${encodeURIComponent(ruleset)}`);
  return data;
};

export const fetchAvailableRulesets = async () => {
  const { data } = await API.get("/api/rules");
  return data.rulesets || [];
};

export const updateRulesData = async (ruleset, updatedData) => {
  const { data } = await API.put(`/api/rules/${encodeURIComponent(ruleset)}`, updatedData);
  return data;
};

export const createRulesData = async (name, rulesetData = {}) => {
  const { data } = await API.post("/api/rules", { name, rulesetData });
  return data;
};

export const deleteRulesData = async (ruleset) => {
  const { data } = await API.delete(`/api/rules/${encodeURIComponent(ruleset)}`);
  return data;
};
