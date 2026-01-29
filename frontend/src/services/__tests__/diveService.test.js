import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

const API = (await import("../axios")).default;
const { fetchDivesForDiver, saveDivesForDiver, deleteDivesForDiver } = await import("../diveService");

describe("diveService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("fetchDivesForDiver -> GET /api/events/:eventId/divers/:participantId/dives", async () => {
    API.get.mockResolvedValueOnce({ data: { dives: [{ id: 1 }] } });

    const res = await fetchDivesForDiver(10, 7);

    expect(API.get).toHaveBeenCalledWith("/api/events/10/divers/7/dives");
    expect(res).toEqual([{ id: 1 }]);
  });

  test("fetchDivesForDiver -> returns [] if missing", async () => {
    API.get.mockResolvedValueOnce({ data: {} });
    expect(await fetchDivesForDiver(1, 2)).toEqual([]);
  });

  test("saveDivesForDiver -> PUT .../dives { dives }", async () => {
    const dives = [{ diveNumber: 1, diveCode: "101A" }];
    API.put.mockResolvedValueOnce({ data: { dives } });

    const res = await saveDivesForDiver(10, 7, dives);

    expect(API.put).toHaveBeenCalledWith("/api/events/10/divers/7/dives", { dives });
    expect(res).toEqual(dives);
  });

  test("deleteDivesForDiver -> DELETE .../dives", async () => {
    API.delete.mockResolvedValueOnce({ data: { dives: [] } });

    const res = await deleteDivesForDiver(10, 7);

    expect(API.delete).toHaveBeenCalledWith("/api/events/10/divers/7/dives");
    expect(res).toEqual([]);
  });
});
