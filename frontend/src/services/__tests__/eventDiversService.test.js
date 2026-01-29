import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

const API = (await import("../axios")).default;
const svc = await import("../eventDiversService");

describe("eventDiversService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("listEventDivers -> GET /api/events/:eventId/divers", async () => {
    API.get.mockResolvedValueOnce({ data: { divers: [{ id: 1 }] } });
    const res = await svc.listEventDivers(10);
    expect(API.get).toHaveBeenCalledWith("/api/events/10/divers");
    expect(res).toEqual([{ id: 1 }]);
  });

  test("getDiversByParticipantId -> GET /api/events/by-participant/:id", async () => {
    API.get.mockResolvedValueOnce({ data: { divers: [{ eventId: 10 }] } });
    const res = await svc.getDiversByParticipantId(7);
    expect(API.get).toHaveBeenCalledWith("/api/events/by-participant/7");
    expect(res).toEqual([{ eventId: 10 }]);
  });

  test("addEventDiver -> POST /api/events/:eventId/divers { participantId }", async () => {
    API.post.mockResolvedValueOnce({ data: { divers: [{ id: 1 }] } });
    const res = await svc.addEventDiver(10, 7);
    expect(API.post).toHaveBeenCalledWith("/api/events/10/divers", { participantId: 7 });
    expect(res).toEqual([{ id: 1 }]);
  });

  test("removeEventDiver -> DELETE /api/events/:eventId/divers/:participantId", async () => {
    API.delete.mockResolvedValueOnce({ data: { divers: [] } });
    const res = await svc.removeEventDiver(10, 7);
    expect(API.delete).toHaveBeenCalledWith("/api/events/10/divers/7");
    expect(res).toEqual([]);
  });

  test("updateEventDiver -> PUT /api/events/:eventId/divers/:participantId", async () => {
    API.put.mockResolvedValueOnce({ data: { divers: [{ id: 99 }] } });
    const res = await svc.updateEventDiver(10, 7, { order: 1 });
    expect(API.put).toHaveBeenCalledWith("/api/events/10/divers/7", { order: 1 });
    expect(res).toEqual([{ id: 99 }]);
  });

  test("reorderEventDivers -> POST /api/events/:eventId/divers/reorder", async () => {
    API.post.mockResolvedValueOnce({ data: { divers: [{ id: "B" }, { id: "A" }] } });
    const res = await svc.reorderEventDivers(10, ["B", "A"]);
    expect(API.post).toHaveBeenCalledWith("/api/events/10/divers/reorder", { participantIds: ["B", "A"] });
    expect(res).toEqual([{ id: "B" }, { id: "A" }]);
  });
});
