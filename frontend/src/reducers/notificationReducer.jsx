import { SET_NOTIFICATION, CLEAR_NOTIFICATION, SET_LOADING } from "../actions/notificationActions";

const initialState = {
  message: "",
  stateType: "",        // success | error | info | warning
  requestStatus: "idle" // idle | loading | success | error
};

const notificationReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_NOTIFICATION:
      return {
        ...state,
        message: action.payload.message,
        stateType: action.payload.stateType,
        requestStatus: action.payload.requestStatus ?? "idle",
      };
    case SET_LOADING:
      return {
        ...state,
        message: action.payload.message,
        stateType: action.payload.stateType,
        requestStatus: action.payload.requestStatus,
      };
    case CLEAR_NOTIFICATION:
      return { ...initialState };
    default:
      return state;
  }
};

export default notificationReducer;