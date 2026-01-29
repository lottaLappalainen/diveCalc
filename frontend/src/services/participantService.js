import API from "./axios";
import { toYearMonthUTC, yearMonthToDateOnly } from "../utils/date";

// API -> UI
const mapApiToUi = (p = {}) => {
  // dateOfBirth may be ISO or null
  const { birthYear, birthMonth } = toYearMonthUTC(p.dateOfBirth);

  // Coerce FKs to number|null (avoid lingering "")
  const numOrNull = (v) =>
    v === "" || v === undefined || v === null ? null : Number(v);

  return {
    id: p.id,
    competitionId: p.competitionId ?? null,
    firstName: p.firstName ?? "",
    lastName: p.lastName ?? "",
    dateOfBirth: p.dateOfBirth ?? null,
    birthYear,
    birthMonth,
    gender: p.gender ?? null,
    licenseNumber: p.licenseNumber ?? null,
    comment: p.comment ?? "",
    allowedToCompete: p.allowedToCompete ?? true,
    team: numOrNull(p.team),
    secondaryTeam: numOrNull(p.secondaryTeam),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
};

// UI -> API (used before POST/PUT)
const mapUiToApi = (p = {}) => {
  // Build a clean date-only
  const dob =
    p.birthYear && p.birthMonth
      ? yearMonthToDateOnly(p.birthYear, p.birthMonth)
      : p.dateOfBirth || null;

  const numOrNull = (v) =>
    v === "" || v === undefined || v === null ? null : Number(v);

  const payload = {
    competitionId: p.competitionId ?? null,
    firstName: p.firstName,
    lastName: p.lastName,
    dateOfBirth: dob,
    gender: p.gender ?? null,
    licenseNumber: p.licenseNumber ?? null,
    comment: p.comment ?? null,
    allowedToCompete: p.allowedToCompete ?? true,
    team: numOrNull(p.team),
    secondaryTeam: numOrNull(p.secondaryTeam),
  };

  // Strip undefined to avoid overwriting accidentally
  Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
  return payload;
};

export const listParticipants = async (params = {}) => {
  const res = await API.get("/api/participants", { params });
  const arr = res.data?.participants ?? [];
  return arr.map(mapApiToUi);
};

export const getParticipant = async (id) => {
  const res = await API.get(`/api/participants/${id}`);
  return mapApiToUi(res.data?.participant ?? null);
};

export const createParticipant = async (participantData) => {
  const payload = mapUiToApi(participantData);
  const res = await API.post("/api/participants", payload);
  return mapApiToUi(res.data?.participant);
};

export const updateParticipantApi = async (id, updates) => {
  const payload = mapUiToApi(updates);
  const res = await API.put(`/api/participants/${id}`, payload);
  return mapApiToUi(res.data?.participant);
};

export const deleteParticipantApi = async (id) => {
  const res = await API.delete(`/api/participants/${id}`);
  return mapApiToUi(res.data?.participant ?? null);
};

export const importParticipants = async (arr = []) => {
  // Normalize each participant before sending
  const normalized = arr.map(mapUiToApi);
  const res = await API.post("/api/participants/import", {
    participants: normalized,
  });
  const created = res.data?.participants ?? [];
  return created.map(mapApiToUi);
};
