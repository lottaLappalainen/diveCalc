import API from "./axios";

// ---- Judges ----
export async function listJudges(competitionId) {
  const { data } = await API.get("/api/judges", { params: { competitionId } });
  return data?.judges ?? [];
}

export async function getJudge(id) {
  const { data } = await API.get(`/api/judges/${id}`);
  return data?.judge ?? null;
}

export async function createJudge(judgeData) {
  // judgeData: { firstName, lastName, team, competitionId }
  const { data } = await API.post("/api/judges", judgeData);
  return data?.judge ?? null;
}

export async function updateJudgeApi(id, updates) {
  const { data } = await API.put(`/api/judges/${id}`, updates);
  return data?.judge ?? null;
}

export async function deleteJudgeApi(id) {
  const { data } = await API.delete(`/api/judges/${id}`);
  return data?.deleted ?? null;
}

// ---- Event assignments ----
// Returns array of assignments with joined judge names
export async function listEventJudges(eventId) {
  const { data } = await API.get(`/api/events/${eventId}/judges`);
  return data?.judges ?? [];
}

// Returns array of assignments with joined event info
export async function listJudgeEvents(judgeId) {
  const { data } = await API.get(`/api/events/by-judge/${judgeId}`);
  return data?.assignments ?? [];
}

// Assign (or upsert) one judge for an event
export async function assignEventJudge(eventId, payload) {
  // payload: { competitionId, judgeId, seatNumber?, role?, isHeadJudge? }
  const { data } = await API.post(`/api/events/${eventId}/judges`, payload);
  return data?.assignment ?? null;
}

export async function updateEventJudge(eventId, assignmentId, updates) {
  const { data } = await API.put(`/api/events/${eventId}/judges/${assignmentId}`, updates);
  return data?.assignment ?? null;
}

export async function removeEventJudge(eventId, assignmentId) {
  const { data } = await API.delete(`/api/events/${eventId}/judges/${assignmentId}`);
  return data?.deleted ?? null;
}

export async function saveEventJudgesBulk(eventId, competitionId, judges) {
  // judges: [{ judgeId, seatNumber, role, isHeadJudge }, ...]
  const { data } = await API.post(`/api/events/${eventId}/judges/bulk`, {
    competitionId,
    judges,
  });
  return data?.judges ?? [];
}