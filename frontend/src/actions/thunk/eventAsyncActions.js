import { setNotification } from "../notificationActions";
import { addEvent, updateEvent, deleteEvent as deleteEventAction, clearEvents } from "../eventActions";
import {
    fetchEventsByCompetition,
    createEvent,
    updateEventApi,
    deleteEventApi,
} from "../../services/eventService";
import { fetchEventJudgesAsync } from "./judgeAsyncActions";
import { loadEventDiversAsync } from "./eventDiversAsyncActions";
import i18n from "../../i18n";

// Load events for current competition and hydrate the store
export const loadEventsForCompetitionAsync = (competitionId) => async(dispatch, getState) => {
    try {
        const { events } = getState();

        if (events.competitionId !== competitionId) {
            dispatch(clearEvents());
        }

        const eventsList = await fetchEventsByCompetition(competitionId);

        eventsList.forEach((ev) => {
            dispatch(addEvent(ev, competitionId));
            dispatch(fetchEventJudgesAsync(ev.id));
            dispatch(loadEventDiversAsync(ev.id));
        });
        dispatch(setNotification({ message: i18n.t("notifications.fetchedEvents"), stateType: "success" }));

        //console.log(`Loaded ${eventsList.length} events for competition ${competitionId}`, eventsList);

    } catch (err) {
        console.error("Failed to load events:", err);
        dispatch(setNotification({ message: i18n.t("notifications.failedFetchEvents"), stateType: "error" }));
    }
};

// Create
export const createEventAsync = (eventData, competitionId) => async(dispatch) => {
    try {
        const created = await createEvent({...eventData, competitionId });
        dispatch(addEvent(created, competitionId));
        dispatch(setNotification({ message: i18n.t("notifications.eventCreated"), stateType: "success" }));
        return created;
    } catch (err) {
        console.error("Create event error:", err);
        dispatch(setNotification({ message: i18n.t("notifications.failedCreateEvent"), stateType: "error" }));
        throw err;
    }
};

// Update
export const updateEventAsync = (eventId, updates) => async(dispatch) => {
    try {
        const updated = await updateEventApi(eventId, updates);
        dispatch(updateEvent(eventId, updated));
        dispatch(setNotification({ message: i18n.t("notifications.eventUpdated"), stateType: "success" }));
        return updated;
    } catch (err) {
        console.error("Update event error:", err);
        dispatch(setNotification({ message: i18n.t("notifications.failedUpdateEvent"), stateType: "error" }));
        throw err;
    }
};

// Delete
export const deleteEventAsync = (eventId) => async(dispatch) => {
    try {
        await deleteEventApi(eventId);
        dispatch(deleteEventAction(eventId));
        dispatch(setNotification({ message: i18n.t("notifications.eventDeleted"), stateType: "success" }));
    } catch (err) {
        console.error("Delete event error:", err);
        dispatch(setNotification({ message: i18n.t("notifications.failedDeleteEvent"), stateType: "error" }));
        throw err;
    }
};