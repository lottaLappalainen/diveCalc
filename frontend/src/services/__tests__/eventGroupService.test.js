import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

const API = (await import("../axios")).default;
const svc = await import("../eventGroupService");

describe("eventGroupService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("listEventGroupsByCompetition -> GET /api/event-groups?competitionId", async () => {
    API.get.mockResolvedValueOnce({ data: { groups: [{ id: 1 }] } });
    const res = await svc.listEventGroupsByCompetition(5);
    expect(API.get).toHaveBeenCalledWith("/api/event-groups", { params: { competitionId: 5 } });
    expect(res).toEqual([{ id: 1 }]);
  });

  test("getEventGroupById -> GET /api/event-groups/:id", async () => {
    API.get.mockResolvedValueOnce({ data: { group: { id: 9 } } });
    const res = await svc.getEventGroupById(9);
    expect(API.get).toHaveBeenCalledWith("/api/event-groups/9");
    expect(res).toEqual({ id: 9 });
  });

  test("createEventGroup -> POST /api/event-groups", async () => {
    API.post.mockResolvedValueOnce({ data: { group: { id: 2 } } });
    const res = await svc.createEventGroup({ name: "G" });
    expect(API.post).toHaveBeenCalledWith("/api/event-groups", { name: "G" });
    expect(res).toEqual({ id: 2 });
  });

  test("updateEventGroup -> PATCH /api/event-groups/:id", async () => {
    API.patch.mockResolvedValueOnce({ data: { group: { id: 2, name: "X" } } });
    const res = await svc.updateEventGroup(2, { name: "X" });
    expect(API.patch).toHaveBeenCalledWith("/api/event-groups/2", { name: "X" });
    expect(res).toEqual({ id: 2, name: "X" });
  });

  test("deleteEventGroup -> DELETE /api/event-groups/:id", async () => {
    API.delete.mockResolvedValueOnce({ data: { ok: true } });
    const res = await svc.deleteEventGroup(3);
    expect(API.delete).toHaveBeenCalledWith("/api/event-groups/3");
    expect(res).toEqual({ ok: true });
  });

  test("addEventToGroup -> POST /api/event-groups/:groupId/events", async () => {
    API.post.mockResolvedValueOnce({ data: { group: { id: 1, events: [10] } } });
    const res = await svc.addEventToGroup(1, 10);
    expect(API.post).toHaveBeenCalledWith("/api/event-groups/1/events", { eventId: 10 });
    expect(res).toEqual({ id: 1, events: [10] });
  });

  test("removeEventFromGroup -> DELETE /api/event-groups/:groupId/events/:eventId", async () => {
    API.delete.mockResolvedValueOnce({ data: { group: { id: 1, events: [] } } });
    const res = await svc.removeEventFromGroup(1, 10);
    expect(API.delete).toHaveBeenCalledWith("/api/event-groups/1/events/10");
    expect(res).toEqual({ id: 1, events: [] });
  });
});
