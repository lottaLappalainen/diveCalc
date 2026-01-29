import { makeId } from "../utils/id";

export const ADD_EVENT = "ADD_EVENT";
export const UPDATE_EVENT = "UPDATE_EVENT";
export const DELETE_EVENT = "DELETE_EVENT";
export const UPDATE_EVENT_RESULTS = "UPDATE_EVENT_RESULTS";
export const CLEAR_EVENTS = "CLEAR_EVENTS";

export const clearEvents = () => ({ type: CLEAR_EVENTS });

export const updateEventResults = (eventId, results) => ({
  type: UPDATE_EVENT_RESULTS,
  payload: { eventId, results },
});

export const addEvent = (eventData = {}, competitionId) => {
  const id = eventData.id || makeId("event_");
  return {
    type: ADD_EVENT,
    payload: { ...eventData, id, competitionId },
  };
};

export const updateEvent = (eventId, updates) => ({
  type: UPDATE_EVENT,
  payload: { eventId, updates },
});

export const deleteEvent = (eventId) => ({
  type: DELETE_EVENT,
  payload: eventId,
});
