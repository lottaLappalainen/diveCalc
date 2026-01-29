import API from "./axios";

export async function listTeams(competitionId) {
  const { data } = await API.get("/api/teams", { params: { competitionId } });
  const raw = Array.isArray(data) ? data : data?.teams || [];
  return raw;
}

export async function getTeam(id) {
  const { data } = await API.get(`/api/teams/${id}`);
  const raw = data?.team || data;
  return raw;
}

export async function createTeam(teamData) {
  const { data } = await API.post("/api/teams", teamData);
  return { team: data?.team || data };
}

export async function updateTeam(id, patch) {
  const { data } = await API.patch(`/api/teams/${id}`, patch);
  return { team: data?.team || data };
}

export async function deleteTeam(id) {
  const { data } = await API.delete(`/api/teams/${id}`);
  return data;
}
