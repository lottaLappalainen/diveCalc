import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

const API = (await import("../axios")).default;
const svc = await import("../teamService");

describe("teamService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("listTeams -> GET /api/teams?competitionId (accepts array or {teams})", async () => {
    API.get.mockResolvedValueOnce({ data: [{ id: 1 }] });
    await expect(svc.listTeams(5)).resolves.toEqual([{ id: 1 }]);
    expect(API.get).toHaveBeenCalledWith("/api/teams", { params: { competitionId: 5 } });

    API.get.mockResolvedValueOnce({ data: { teams: [{ id: 2 }] } });
    await expect(svc.listTeams(5)).resolves.toEqual([{ id: 2 }]);
  });

  test("getTeam -> GET /api/teams/:id (accepts {team} or raw)", async () => {
    API.get.mockResolvedValueOnce({ data: { team: { id: 9 } } });
    await expect(svc.getTeam(9)).resolves.toEqual({ id: 9 });
    expect(API.get).toHaveBeenCalledWith("/api/teams/9");
  });

  test("createTeam -> POST /api/teams returns { team }", async () => {
    API.post.mockResolvedValueOnce({ data: { team: { id: 1 } } });
    const res = await svc.createTeam({ name: "T" });
    expect(API.post).toHaveBeenCalledWith("/api/teams", { name: "T" });
    expect(res).toEqual({ team: { id: 1 } });
  });

  test("updateTeam -> PATCH /api/teams/:id returns { team }", async () => {
    API.patch.mockResolvedValueOnce({ data: { team: { id: 2, name: "U" } } });
    const res = await svc.updateTeam(2, { name: "U" });
    expect(API.patch).toHaveBeenCalledWith("/api/teams/2", { name: "U" });
    expect(res).toEqual({ team: { id: 2, name: "U" } });
  });

  test("deleteTeam -> DELETE /api/teams/:id", async () => {
    API.delete.mockResolvedValueOnce({ data: { ok: true } });
    const res = await svc.deleteTeam(3);
    expect(API.delete).toHaveBeenCalledWith("/api/teams/3");
    expect(res).toEqual({ ok: true });
  });
});
