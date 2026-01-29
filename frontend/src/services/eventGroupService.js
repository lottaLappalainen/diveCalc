import API from "./axios";

export async function listEventGroupsByCompetition(competitionId) {
  const { data } = await API.get("/api/event-groups", { params: { competitionId } });
  return data.groups || [];
}

export async function getEventGroupById(id) {
  const { data } = await API.get(`/api/event-groups/${id}`);
  return data.group;
}

export async function createEventGroup(payload) {
  const { data } = await API.post("/api/event-groups", payload);
  return data.group;
}

export async function updateEventGroup(id, payload) {
  const { data } = await API.patch(`/api/event-groups/${id}`, payload);
  return data.group;
}

export async function deleteEventGroup(id) {
  const { data } = await API.delete(`/api/event-groups/${id}`);
  return data; // { ok: true }
}

export async function addEventToGroup(groupId, eventId) {
  const { data } = await API.post(`/api/event-groups/${groupId}/events`, { eventId });
  return data.group;
}

export async function removeEventFromGroup(groupId, eventId) {
  const { data } = await API.delete(`/api/event-groups/${groupId}/events/${eventId}`);
  return data.group;
}
