import { jest } from "@jest/globals";
import { makeId } from "../utils/id";

describe("makeId utility", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test("returns a string starting with default prefix 'id_' if no prefix provided", () => {
    const id = makeId();
    expect(id.startsWith("id_")).toBe(true);
  });

  test("returns a string starting with custom prefix if provided", () => {
    const prefix = "custom_";
    const id = makeId(prefix);
    expect(id.startsWith(prefix)).toBe(true);
  });

  test("uses crypto.randomUUID if available", () => {
    const mockUUID = "123e4567-e89b-12d3-a456-426614174000";
    const spy = jest.spyOn(global.crypto, "randomUUID").mockReturnValue(mockUUID);

    const id = makeId("test_");
    expect(id).toBe(`test_${mockUUID}`);
    expect(spy).toHaveBeenCalled();

    spy.mockRestore();
  });

  test("falls back to Date.now and Math.random if crypto.randomUUID not available", () => {
    const spy = jest.spyOn(global.crypto, "randomUUID").mockImplementation(() => {
      throw new Error("not available");
    });

    const nowSpy = jest.spyOn(Date, "now").mockReturnValue(1672531200000);
    const randomSpy = jest.spyOn(Math, "random").mockReturnValue(0.1234);

    const id = makeId("fallback_");
    const expected = `fallback_${(1672531200000).toString(36)}_${Math.floor(0.1234 * 10000).toString(36)}`;
    expect(id).toBe(expected);

    spy.mockRestore();
    nowSpy.mockRestore();
    randomSpy.mockRestore();
  });

  test("generated IDs are unique", () => {
    const ids = new Set();
    for (let i = 0; i < 1000; i++) {
      ids.add(makeId("uniq_"));
    }
    expect(ids.size).toBe(1000);
  });
});
