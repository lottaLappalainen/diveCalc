import { composeWithDevTools } from "@redux-devtools/extension";
import { applyMiddleware, combineReducers, legacy_createStore } from "redux";
import { thunk } from "redux-thunk";

import participantReducer from "../reducers/participantReducer";
import competitionReducer from "../reducers/competitionReducer";
import diveReducer from "../reducers/diveReducer";
import eventGroupReducer from "../reducers/eventGroupReducer";
import eventReducer from "../reducers/eventReducer";
import judgeReducer from "../reducers/judgeReducer";
import notificationReducer from "../reducers/notificationReducer";
import resultReducer from "../reducers/resultReducer";
import rulesReducer from "../reducers/rulesReducer";
import teamReducer from "../reducers/teamReducer";

import { persistMiddleware } from "../middleware/persistMiddleware";

const rootReducer = combineReducers({
  teams: teamReducer,
  eventGroups: eventGroupReducer,
  competition: competitionReducer,
  notification: notificationReducer,
  events: eventReducer,
  rules: rulesReducer,
  participants: participantReducer,
  judges: judgeReducer,
  results: resultReducer,
  dives: diveReducer,
});

export default legacy_createStore(
  rootReducer,
  composeWithDevTools(applyMiddleware(thunk, persistMiddleware))
);
