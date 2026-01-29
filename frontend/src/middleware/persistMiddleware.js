export const persistMiddleware = (store) => (next) => (action) => {
  const result = next(action);

  const state = store.getState();

  try {
    const selId = state.competition?.currentCompetition?.id ?? null;
    if (selId != null) {
      localStorage.setItem("selectedCompetitionId", String(selId));
    } else {
      localStorage.removeItem("selectedCompetitionId");
    }

    //Events slice (keep shape as reducer expects: { byId, allIds })
    // if (state.events) {
    //   localStorage.setItem("events", JSON.stringify(state.events));
    // } else {
    //   localStorage.removeItem("events");
    // }

    // Event Groups slice (keep shape as reducer expects: { byId, allIds })
    // if (state.eventGroups) {
    //   localStorage.setItem("eventGroups", JSON.stringify(state.eventGroups));
    // } else {
    //   localStorage.removeItem("eventGroups");
    // }

    // Participants: reducer expects an array at localStorage "participants"
    // const participantsArr =
    //   state.participants?.participants ?? // modern slice shape { participants: [...] }
    //   (Array.isArray(state.participants) ? state.participants : null); // or slice itself is an array
    // if (participantsArr !== null) {
    //   localStorage.setItem("participants", JSON.stringify(participantsArr));
    // } else {
    //   localStorage.removeItem("participants");
    // }

    // Teams: persist an array
    // const teamsArr =
    //   state.teams?.teams ?? (Array.isArray(state.teams) ? state.teams : null);
    // if (teamsArr !== null) {
    //   localStorage.setItem("teams", JSON.stringify(teamsArr));
    // } else {
    //   localStorage.removeItem("teams");
    // }

    // Judges: persist an array
    // const judgesArr =
    //   state.judges?.judges ?? (Array.isArray(state.judges) ? state.judges : null);
    // if (judgesArr !== null) {
    //   localStorage.setItem("judges", JSON.stringify(judgesArr));
    // } else {
    //   localStorage.removeItem("judges");
    // }

    // Rules: be flexible with types
    // if (state.rules?.selectedRules !== undefined && state.rules?.selectedRules !== null) {
    //   const sel = state.rules.selectedRules;
    //   // stringify non-string values
    //   if (typeof sel === "string") {
    //     localStorage.setItem("selectedRules", sel);
    //   } else {
    //     localStorage.setItem("selectedRules", JSON.stringify(sel));
    //   }
    // }

    // if (state.rules?.rulesData !== undefined && state.rules?.rulesData !== null) {
    //   localStorage.setItem("rulesData", JSON.stringify(state.rules.rulesData));
    // }
  } catch (err) {
    console.error("Failed to persist Redux state:", err);
  }

  return result;
};
