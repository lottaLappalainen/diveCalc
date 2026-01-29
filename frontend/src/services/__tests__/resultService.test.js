import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const api = (await import("../axios")).default;
const resultService = (await import("../resultService")).default;

describe("resultService", () => {
  beforeEach(() => jest.clearAllMocks());

  test("clearEventResults -> DELETE /results/:eventId and returns response.data", async () => {
    api.delete.mockResolvedValueOnce({ data: { ok: true } });

    const res = await resultService.clearEventResults(10);

    expect(api.delete).toHaveBeenCalledWith("/results/10");
    expect(res).toEqual({ ok: true });
  });
});
