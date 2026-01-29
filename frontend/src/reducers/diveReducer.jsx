import {
  SET_DIVER_DIVES,
  CLEAR_DIVER_DIVES,
  CLEAR_ALL_DIVES,
} from "../actions/diveActions";

const initialState = {
  // byKey: { "eventId:participantId": [dives...] }
  byKey: {},
  loading: false,
  error: null,
};

export default function diveReducer(state = initialState, action) {
  switch (action.type) {
    case SET_DIVER_DIVES: {
      const { key, dives } = action.payload;
      return {
        ...state,
        byKey: {
          ...state.byKey,
          [key]: Array.isArray(dives) ? dives.slice() : [],
        },
        loading: false,
        error: null,
      };
    }

    case CLEAR_DIVER_DIVES: {
      const { key } = action.payload;
      const nextByKey = { ...state.byKey };
      delete nextByKey[key];
      return {
        ...state,
        byKey: nextByKey,
      };
    }

    case CLEAR_ALL_DIVES: {
      return {
        ...initialState,
      };
    }

    default:
      return state;
  }
}
