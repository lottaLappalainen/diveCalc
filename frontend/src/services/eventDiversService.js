import API from "./axios";

export const listEventDivers = async (eventId) => {
  const { data } = await API.get(`/api/events/${encodeURIComponent(eventId)}/divers`);
  return data?.divers ?? [];
};

export const getDiversByParticipantId = async (participantId) => {
  const { data } = await API.get(`/api/events/by-participant/${encodeURIComponent(participantId)}`);
  return data?.divers ?? [];
};

export const addEventDiver = async (eventId, participantId) => {
  const { data } = await API.post(`/api/events/${encodeURIComponent(eventId)}/divers`, { participantId });
  return data?.divers ?? [];
};

export const removeEventDiver = async (eventId, participantId) => {
  const { data } = await API.delete(`/api/events/${encodeURIComponent(eventId)}/divers/${encodeURIComponent(participantId)}`);
  return data?.divers ?? [];
};

export const updateEventDiver = async (eventId, participantId, patch) => {
  const { data } = await API.put(`/api/events/${encodeURIComponent(eventId)}/divers/${encodeURIComponent(participantId)}`, patch);
  return data?.divers ?? [];
};

export const reorderEventDivers = async (eventId, participantIds) => {
  const { data } = await API.post(`/api/events/${encodeURIComponent(eventId)}/divers/reorder`, { participantIds });
  return data?.divers ?? [];
};
