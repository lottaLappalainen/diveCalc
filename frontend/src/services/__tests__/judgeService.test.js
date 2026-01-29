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

const API = (await import("../axios")).default;

const {
  listJudges,
  getJudge,
  createJudge,
  updateJudgeApi,
  deleteJudgeApi,
  listEventJudges,
  listJudgeEvents,
  assignEventJudge,
  updateEventJudge,
  removeEventJudge,
  saveEventJudgesBulk,
} = await import("../judgeService");

describe("judgeService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ---- Judges ----
  test("listJudges -> GET /api/judges?competitionId and returns data.judges||[]", async () => {
    API.get.mockResolvedValueOnce({ data: { judges: [{ id: 1 }] } });

    const res = await listJudges(5);

    expect(API.get).toHaveBeenCalledWith("/api/judges", { params: { competitionId: 5 } });
    expect(res).toEqual([{ id: 1 }]);

    API.get.mockResolvedValueOnce({ data: {} });
    await expect(listJudges(5)).resolves.toEqual([]);
  });

  test("getJudge -> GET /api/judges/:id and returns data.judge||null", async () => {
    API.get.mockResolvedValueOnce({ data: { judge: { id: 7 } } });

    const res = await getJudge(7);

    expect(API.get).toHaveBeenCalledWith("/api/judges/7");
    expect(res).toEqual({ id: 7 });

    API.get.mockResolvedValueOnce({ data: {} });
    await expect(getJudge(7)).resolves.toBeNull();
  });

  test("createJudge -> POST /api/judges and returns data.judge||null", async () => {
    const payload = { firstName: "A", lastName: "B", competitionId: 1 };

    API.post.mockResolvedValueOnce({ data: { judge: { id: 10, ...payload } } });

    const res = await createJudge(payload);

    expect(API.post).toHaveBeenCalledWith("/api/judges", payload);
    expect(res).toEqual({ id: 10, ...payload });

    API.post.mockResolvedValueOnce({ data: {} });
    await expect(createJudge(payload)).resolves.toBeNull();
  });

  test("updateJudgeApi -> PUT /api/judges/:id and returns data.judge||null", async () => {
    API.put.mockResolvedValueOnce({ data: { judge: { id: 3, firstName: "X" } } });

    const res = await updateJudgeApi(3, { firstName: "X" });

    expect(API.put).toHaveBeenCalledWith("/api/judges/3", { firstName: "X" });
    expect(res).toEqual({ id: 3, firstName: "X" });

    API.put.mockResolvedValueOnce({ data: {} });
    await expect(updateJudgeApi(3, {})).resolves.toBeNull();
  });

  test("deleteJudgeApi -> DELETE /api/judges/:id and returns data.deleted||null", async () => {
    API.delete.mockResolvedValueOnce({ data: { deleted: true } });

    const res = await deleteJudgeApi(9);

    expect(API.delete).toHaveBeenCalledWith("/api/judges/9");
    expect(res).toBe(true);

    API.delete.mockResolvedValueOnce({ data: {} });
    await expect(deleteJudgeApi(9)).resolves.toBeNull();
  });

  // ---- Event assignments ----
  test("listEventJudges -> GET /api/events/:eventId/judges and returns data.judges||[]", async () => {
    API.get.mockResolvedValueOnce({ data: { judges: [{ judgeId: 1 }] } });

    const res = await listEventJudges(100);

    expect(API.get).toHaveBeenCalledWith("/api/events/100/judges");
    expect(res).toEqual([{ judgeId: 1 }]);

    API.get.mockResolvedValueOnce({ data: {} });
    await expect(listEventJudges(100)).resolves.toEqual([]);
  });

  test("listJudgeEvents -> GET /api/events/by-judge/:judgeId and returns data.assignments||[]", async () => {
    API.get.mockResolvedValueOnce({ data: { assignments: [{ eventId: 5 }] } });

    const res = await listJudgeEvents(12);

    expect(API.get).toHaveBeenCalledWith("/api/events/by-judge/12");
    expect(res).toEqual([{ eventId: 5 }]);

    API.get.mockResolvedValueOnce({ data: {} });
    await expect(listJudgeEvents(12)).resolves.toEqual([]);
  });

  test("assignEventJudge -> POST /api/events/:eventId/judges and returns data.assignment||null", async () => {
    const payload = { competitionId: 1, judgeId: 2, seatNumber: 3 };

    API.post.mockResolvedValueOnce({ data: { assignment: { id: 99, ...payload } } });

    const res = await assignEventJudge(10, payload);

    expect(API.post).toHaveBeenCalledWith("/api/events/10/judges", payload);
    expect(res).toEqual({ id: 99, ...payload });

    API.post.mockResolvedValueOnce({ data: {} });
    await expect(assignEventJudge(10, payload)).resolves.toBeNull();
  });

  test("updateEventJudge -> PUT /api/events/:eventId/judges/:assignmentId and returns data.assignment||null", async () => {
    API.put.mockResolvedValueOnce({ data: { assignment: { id: 5, role: "H" } } });

    const res = await updateEventJudge(10, 5, { role: "H" });

    expect(API.put).toHaveBeenCalledWith("/api/events/10/judges/5", { role: "H" });
    expect(res).toEqual({ id: 5, role: "H" });

    API.put.mockResolvedValueOnce({ data: {} });
    await expect(updateEventJudge(10, 5, {})).resolves.toBeNull();
  });

  test("removeEventJudge -> DELETE /api/events/:eventId/judges/:assignmentId and returns data.deleted||null", async () => {
    API.delete.mockResolvedValueOnce({ data: { deleted: true } });

    const res = await removeEventJudge(10, 5);

    expect(API.delete).toHaveBeenCalledWith("/api/events/10/judges/5");
    expect(res).toBe(true);

    API.delete.mockResolvedValueOnce({ data: {} });
    await expect(removeEventJudge(10, 5)).resolves.toBeNull();
  });

  test("saveEventJudgesBulk -> POST /api/events/:eventId/judges/bulk and returns data.judges||[]", async () => {
    const judges = [{ judgeId: 1, seatNumber: 1 }];
    API.post.mockResolvedValueOnce({ data: { judges: [{ judgeId: 1, seatNumber: 1 }] } });

    const res = await saveEventJudgesBulk(10, 99, judges);

    expect(API.post).toHaveBeenCalledWith("/api/events/10/judges/bulk", {
      competitionId: 99,
      judges,
    });
    expect(res).toEqual([{ judgeId: 1, seatNumber: 1 }]);

    API.post.mockResolvedValueOnce({ data: {} });
    await expect(saveEventJudgesBulk(10, 99, judges)).resolves.toEqual([]);
  });
});
