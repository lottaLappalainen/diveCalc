import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

const API = (await import("../axios")).default;
const svc = await import("../ruleService");

describe("ruleService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("fetchRulesData -> GET /api/rules/:ruleset", async () => {
    API.get.mockResolvedValueOnce({ data: { hello: "world" } });
    const res = await svc.fetchRulesData("FINNCUP");
    expect(API.get).toHaveBeenCalledWith("/api/rules/FINNCUP");
    expect(res).toEqual({ hello: "world" });
  });

  test("fetchAvailableRulesets -> GET /api/rules returns data.rulesets||[]", async () => {
    API.get.mockResolvedValueOnce({ data: { rulesets: ["A", "B"] } });
    await expect(svc.fetchAvailableRulesets()).resolves.toEqual(["A", "B"]);

    API.get.mockResolvedValueOnce({ data: {} });
    await expect(svc.fetchAvailableRulesets()).resolves.toEqual([]);
  });

  test("updateRulesData -> PUT /api/rules/:ruleset", async () => {
    API.put.mockResolvedValueOnce({ data: { ok: true } });
    const res = await svc.updateRulesData("X", { a: 1 });
    expect(API.put).toHaveBeenCalledWith("/api/rules/X", { a: 1 });
    expect(res).toEqual({ ok: true });
  });

  test("createRulesData -> POST /api/rules", async () => {
    API.post.mockResolvedValueOnce({ data: { id: "new" } });
    const res = await svc.createRulesData("MyRules", { foo: 1 });
    expect(API.post).toHaveBeenCalledWith("/api/rules", { name: "MyRules", rulesetData: { foo: 1 } });
    expect(res).toEqual({ id: "new" });
  });

  test("deleteRulesData -> DELETE /api/rules/:ruleset", async () => {
    API.delete.mockResolvedValueOnce({ data: { ok: true } });
    const res = await svc.deleteRulesData("X");
    expect(API.delete).toHaveBeenCalledWith("/api/rules/X");
    expect(res).toEqual({ ok: true });
  });
});
