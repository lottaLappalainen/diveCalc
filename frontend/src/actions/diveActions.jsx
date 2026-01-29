export const SET_DIVER_DIVES = "SET_DIVER_DIVES";
export const CLEAR_DIVER_DIVES = "CLEAR_DIVER_DIVES";
export const CLEAR_ALL_DIVES = "CLEAR_ALL_DIVES";

// Helper: key for per-diver storage
export const makeDiveKey = (eventId, participantId) =>
  `${String(eventId)}:${String(participantId)}`;

// Set dives for a single diver in a given event in the dive slice.
export const setDiverDives = (eventId, participantId, dives) => ({
  type: SET_DIVER_DIVES,
  payload: { key: makeDiveKey(eventId, participantId), eventId, participantId, dives },
});

// Clear dives for a single diver in a given event.
export const clearDiverDives = (eventId, participantId) => ({
  type: CLEAR_DIVER_DIVES,
  payload: { key: makeDiveKey(eventId, participantId), eventId, participantId },
});

// Clear all dives from the dive slice.
export const clearAllDives = () => ({
  type: CLEAR_ALL_DIVES,
});
