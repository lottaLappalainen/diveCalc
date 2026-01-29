import API from "./axios";

/**
 * Fetch all dives for a given diver (participant) in a specific event.
 */
export async function fetchDivesForDiver(eventId, participantId) {
  const { data } = await API.get(
    `/api/events/${encodeURIComponent(eventId)}/divers/${encodeURIComponent(
      participantId
    )}/dives`
  );
  return data?.dives ?? [];
}

/**
 * Replace all dives for a given diver in a specific event.
 * Expects dives with dive* fields:
 * [{ diveNumber, diveCode, diveHeight, diveDifficulty, diveDescription, diveGroups, diveDirections }, ...]
 */
export async function saveDivesForDiver(eventId, participantId, dives = []) {
  const { data } = await API.put(
    `/api/events/${encodeURIComponent(eventId)}/divers/${encodeURIComponent(
      participantId
    )}/dives`,
    { dives }
  );
  return data?.dives ?? [];
}

/**
 * Delete all dives for a given diver in a specific event.
 */
export async function deleteDivesForDiver(eventId, participantId) {
  const { data } = await API.delete(
    `/api/events/${encodeURIComponent(eventId)}/divers/${encodeURIComponent(
      participantId
    )}/dives`
  );
  return data?.dives ?? [];
}
