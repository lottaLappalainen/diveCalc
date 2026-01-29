import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.unstable_mockModule("../../utils/date", () => ({
  __esModule: true,
  toDateInput: jest.fn((v) => v),
  fromDateInput: jest.fn((v) => v),
}));

const API = (await import("../axios")).default;
const {
  listCompetitions,
  getCompetitionById,
  createCompetition,
  updateCompetition,
  deleteCompetition,
} = await import("../competitionService");

describe("competitionService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("listCompetitions -> GET /api/competitions and maps array", async () => {
    API.get.mockResolvedValueOnce({ data: [{ id: 1 }, { id: 2 }] });

    const res = await listCompetitions();

    expect(API.get).toHaveBeenCalledWith("/api/competitions");
    expect(res).toEqual([{ id: 1, ruleset: "" }, { id: 2, ruleset: "" }]);
  });

  test("listCompetitions -> returns [] if backend not array", async () => {
    API.get.mockResolvedValueOnce({ data: { data: { not: "array" } } });
    const res = await listCompetitions();
    expect(res).toEqual([]);
  });

  test("getCompetitionById -> GET /api/competitions/:id", async () => {
    API.get.mockResolvedValueOnce({ data: { id: 5, ruleset: "X" } });

    const res = await getCompetitionById(5);

    expect(API.get).toHaveBeenCalledWith("/api/competitions/5");
    expect(res).toEqual({ id: 5, ruleset: "X", startDate: undefined, endDate: undefined });
  });

  test("createCompetition -> POST /api/competitions with backend payload", async () => {
    API.post.mockResolvedValueOnce({ data: { id: 9, name: "A" } });

    const res = await createCompetition({ name: " A " });

    expect(API.post).toHaveBeenCalledWith(
      "/api/competitions",
      expect.objectContaining({ name: "A" })
    );
    expect(res).toEqual({ id: 9, name: "A", ruleset: "", startDate: undefined, endDate: undefined });
  });

  test("updateCompetition -> PUT /api/competitions/:id", async () => {
    API.put.mockResolvedValueOnce({ data: { id: 7, name: "Updated" } });

    const res = await updateCompetition(7, { name: "Updated" });

    expect(API.put).toHaveBeenCalledWith(
      "/api/competitions/7",
      expect.objectContaining({ name: "Updated" })
    );
    expect(res.id).toBe(7);
  });

  test("deleteCompetition -> DELETE /api/competitions/:id", async () => {
    API.delete.mockResolvedValueOnce({ data: { id: 3 } });

    const res = await deleteCompetition(3);

    expect(API.delete).toHaveBeenCalledWith("/api/competitions/3");
    expect(res.id).toBe(3);
  });
});
