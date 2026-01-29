export const SET_NOTIFICATION = "SET_NOTIFICATION";
export const CLEAR_NOTIFICATION = "CLEAR_NOTIFICATION";
export const SET_LOADING = "SET_LOADING";

export const setNotification = ({ message = "", stateType = "", requestStatus = "idle" }) => ({
  type: SET_NOTIFICATION,
  payload: { message, stateType, requestStatus },
});

export const clearNotification = () => ({
  type: CLEAR_NOTIFICATION,
});

export const setLoading = (isLoading = true, message = "Loading...") => ({
  type: SET_LOADING,
  payload: {
    requestStatus: isLoading ? "loading" : "idle",
    message: isLoading ? message : "",
    stateType: isLoading ? "info" : "",
  },
});
