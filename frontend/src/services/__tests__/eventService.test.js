import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

const API = (await import("../axios")).default;
const svc = await import("../eventService");

describe("eventService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("fetchEventsByCompetition -> GET /api/events?competitionId", async () => {
    API.get.mockResolvedValueOnce({ data: { events: [{ id: 1 }] } });
    const res = await svc.fetchEventsByCompetition(5);
    expect(API.get).toHaveBeenCalledWith("/api/events", { params: { competitionId: 5 } });
    expect(res).toEqual([{ id: 1 }]);
  });

  test("createEvent -> POST /api/events", async () => {
    API.post.mockResolvedValueOnce({ data: { event: { id: 9 } } });
    const res = await svc.createEvent({ name: "E" });
    expect(API.post).toHaveBeenCalledWith("/api/events", { name: "E" });
    expect(res).toEqual({ id: 9 });
  });

  test("updateEventApi -> PUT /api/events/:id", async () => {
    API.put.mockResolvedValueOnce({ data: { event: { id: 7, name: "U" } } });
    const res = await svc.updateEventApi(7, { name: "U" });
    expect(API.put).toHaveBeenCalledWith("/api/events/7", { name: "U" });
    expect(res).toEqual({ id: 7, name: "U" });
  });

  test("deleteEventApi -> DELETE /api/events/:id", async () => {
    API.delete.mockResolvedValueOnce({ data: { event: { id: 3 } } });
    const res = await svc.deleteEventApi(3);
    expect(API.delete).toHaveBeenCalledWith("/api/events/3");
    expect(res).toEqual({ id: 3 });
  });
});
