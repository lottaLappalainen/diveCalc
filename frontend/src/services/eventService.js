import API from "./axios";

export async function fetchEventsByCompetition(competitionId) {
  const { data } = await API.get("/api/events", { params: { competitionId } });
  return data?.events ?? [];
}

export async function createEvent(payload) {
  const { data } = await API.post("/api/events", payload);
  return data?.event ?? {};
}

export async function updateEventApi(id, updates) {
  const { data } = await API.put(`/api/events/${encodeURIComponent(id)}`, updates);
  return data?.event ?? {};
}

export async function deleteEventApi(id) {
  const { data } = await API.delete(`/api/events/${encodeURIComponent(id)}`);
  return data?.event ?? {};
}
