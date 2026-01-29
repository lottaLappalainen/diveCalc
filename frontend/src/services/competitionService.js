import API from "./axios";
import { toDateInput, fromDateInput } from "../utils/date";

const mapApiToUi = (row = {}) => ({
  ...row,
  ruleset: row.ruleset || "",

  startDate: toDateInput(row.startDate),
  endDate: toDateInput(row.endDate),
});

const toBackendPayload = (data = {}) => ({
  name: data.name?.trim(),
  startDate: fromDateInput(data.startDate),
  endDate: fromDateInput(data.endDate),

  location: data.location || data.place || "",
  manager: data.manager || "",

  webId: data.webId || "",
  liveResultsUrl: data.liveResultsUrl || "",
  competitionBrowserUrl: data.competitionBrowserUrl || "",
  file: data.file || "",

  ruleset: data.ruleset || "",
});

const fromBackendRaw = (res) => res?.data?.data ?? res?.data ?? res;

// GET /api/competitions
export async function listCompetitions() {
  const res = await API.get("/api/competitions");
  const data = fromBackendRaw(res);
  return Array.isArray(data) ? data.map(mapApiToUi) : [];
}

// GET /api/competitions/:id
export async function getCompetitionById(id) {
  const res = await API.get(`/api/competitions/${id}`);
  return mapApiToUi(fromBackendRaw(res));
}

// POST /api/competitions
export async function createCompetition(form) {
  const res = await API.post("/api/competitions", toBackendPayload(form));
  return mapApiToUi(fromBackendRaw(res));
}

// PUT /api/competitions/:id
export async function updateCompetition(id, updates) {
  const res = await API.put(
    `/api/competitions/${id}`,
    toBackendPayload(updates)
  );
  return mapApiToUi(fromBackendRaw(res));
}

// DELETE /api/competitions/:id
export async function deleteCompetition(id) {
  const res = await API.delete(`/api/competitions/${id}`);
  return mapApiToUi(fromBackendRaw(res));
}
