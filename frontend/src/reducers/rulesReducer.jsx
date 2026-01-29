import { SET_RULES, SET_RULES_DATA, SET_AVAILABLE_RULES } from "../actions/rulesActions";

const initialState = {
  selectedRules: "",
  rulesData: null,
  availableRules: [], 
};

export default function rulesReducer(state = initialState, action) {
  switch (action.type) {
    case SET_RULES:
      return { ...state, selectedRules: action.payload || "", rulesData: null };

    case SET_RULES_DATA:
      return { ...state, rulesData: action.payload };

    case SET_AVAILABLE_RULES:
      return { ...state, availableRules: action.payload || [] };

    default:
      return state;
  }
}
