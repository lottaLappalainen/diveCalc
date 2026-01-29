import { describe, test, expect, jest, beforeEach, afterEach } from "@jest/globals";

jest.unstable_mockModule("../../../services/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.unstable_mockModule("../../../services/ruleService", () => ({
  __esModule: true,
  fetchRulesData: jest.fn(),
  updateRulesData: jest.fn(),
  createRulesData: jest.fn(),
  deleteRulesData: jest.fn(),
  fetchAvailableRulesets: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const ruleService = await import("../../../services/ruleService");

const {
  loadAvailableRulesets,
  loadRulesData,
  saveRulesData,
  createNewRuleset,
  deleteRuleset,
} = await import("../rulesAsyncActions");

await import("../../rulesActions.jsx");
await import("../../notificationActions.jsx");

const flushPromises = () => Promise.resolve();

describe("rulesAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("loadAvailableRulesets", () => {
    test("dispatches SET_AVAILABLE_RULES with fetched keys", async () => {
      const dispatch = jest.fn();
      ruleService.fetchAvailableRulesets.mockResolvedValueOnce(["A", "B"]);

      await loadAvailableRulesets()(dispatch);

      expect(ruleService.fetchAvailableRulesets).toHaveBeenCalled();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_AVAILABLE_RULES",
          payload: ["A", "B"],
        })
      );
    });

    test("on failure dispatches rules.failedFetchRulesets notification (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      ruleService.fetchAvailableRulesets.mockRejectedValueOnce(new Error("no"));

      await loadAvailableRulesets()(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.failedFetchRulesets",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("loadRulesData", () => {
    test("if ruleset is falsy: dispatches SET_RULES_DATA(null) and returns", async () => {
      const dispatch = jest.fn();

      await loadRulesData(null)(dispatch);

      expect(ruleService.fetchRulesData).not.toHaveBeenCalled();
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES_DATA",
          payload: null,
        })
      );
    });

    test("success on first try: dispatches SET_RULES_DATA(data)", async () => {
      const dispatch = jest.fn();
      const data = { hello: "world" };

      ruleService.fetchRulesData.mockResolvedValueOnce(data);

      await loadRulesData("ruleset1")(dispatch);

      expect(ruleService.fetchRulesData).toHaveBeenCalledWith("ruleset1");

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES_DATA",
          payload: data,
        })
      );
    });

    test("retries on failure then succeeds: dispatches SET_RULES_DATA after retries", async () => {
      jest.useFakeTimers();

      const dispatch = jest.fn();
      const data = { ok: true };

      // fail twice, then succeed
      ruleService.fetchRulesData
        .mockRejectedValueOnce(new Error("fail1"))
        .mockRejectedValueOnce(new Error("fail2"))
        .mockResolvedValueOnce(data);

      const p = loadRulesData("r1")(dispatch);

      // attempt1 fail -> sleep 120
      await flushPromises();
      await jest.advanceTimersByTimeAsync(120);
      await flushPromises();

      // attempt2 fail -> sleep 240
      await jest.advanceTimersByTimeAsync(240);
      await flushPromises();

      // attempt3 resolves
      await p;

      expect(ruleService.fetchRulesData).toHaveBeenCalledTimes(3);
      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES_DATA",
          payload: data,
        })
      );
    });

    test("exhausts retries: dispatches rules.failedFetchRules notification", async () => {
      jest.useFakeTimers();

      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      ruleService.fetchRulesData
        .mockRejectedValueOnce(new Error("1"))
        .mockRejectedValueOnce(new Error("2"))
        .mockRejectedValueOnce(new Error("3"))
        .mockRejectedValueOnce(new Error("4"));

      const p = loadRulesData("r1")(dispatch);

      // sleeps: 120, 240, 360, 480 (after each failed attempt)
      await flushPromises();
      await jest.advanceTimersByTimeAsync(120 + 240 + 360 + 480);
      await flushPromises();

      await p;

      expect(ruleService.fetchRulesData).toHaveBeenCalledTimes(4);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.failedFetchRules",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("saveRulesData", () => {
    test("calls updateRulesData, dispatches SET_RULES_DATA(updatedData) + saveSuccess", async () => {
      const dispatch = jest.fn();
      const updatedData = { a: 1 };

      ruleService.updateRulesData.mockResolvedValueOnce({ ok: true });

      await saveRulesData("r1", updatedData)(dispatch);

      expect(ruleService.updateRulesData).toHaveBeenCalledWith("r1", updatedData);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES_DATA",
          payload: updatedData,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.saveSuccess",
            stateType: "success",
          }),
        })
      );
    });

    test("on failure dispatches rules.saveFail (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      ruleService.updateRulesData.mockRejectedValueOnce(new Error("no"));

      await saveRulesData("r1", { a: 1 })(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.saveFail",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("createNewRuleset", () => {
    test("with baseRuleset: fetches base data, creates, reloads available, sets rules, loads rules data, notifies success", async () => {
      const dispatch = jest.fn(async (actionOrThunk) => {
        // allow nested thunks: dispatch(fn)
        if (typeof actionOrThunk === "function") {
          return actionOrThunk(dispatch);
        }
        return actionOrThunk;
      });

      ruleService.fetchRulesData.mockResolvedValueOnce({ base: true });
      ruleService.createRulesData.mockResolvedValueOnce({ ok: true });
      ruleService.fetchAvailableRulesets.mockResolvedValueOnce(["base", "newOne"]);
      // when createNewRuleset dispatches loadRulesData(name)
      ruleService.fetchRulesData.mockResolvedValueOnce({ created: true });

      await createNewRuleset("newOne", "base")(dispatch);

      expect(ruleService.fetchRulesData).toHaveBeenCalledWith("base");
      expect(ruleService.createRulesData).toHaveBeenCalledWith("newOne", { base: true });
      expect(ruleService.fetchAvailableRulesets).toHaveBeenCalled();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_AVAILABLE_RULES",
          payload: ["base", "newOne"],
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES",
          payload: "newOne",
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES_DATA",
          payload: { created: true },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.createSuccess",
            stateType: "success",
          }),
        })
      );
    });

    test("if base fetch fails: still creates empty base {} and continues (silences console.warn)", async () => {
      const dispatch = jest.fn(async (actionOrThunk) => {
        if (typeof actionOrThunk === "function") return actionOrThunk(dispatch);
        return actionOrThunk;
      });

      const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      ruleService.fetchRulesData.mockRejectedValueOnce(new Error("base missing"));
      ruleService.createRulesData.mockResolvedValueOnce({ ok: true });
      ruleService.fetchAvailableRulesets.mockResolvedValueOnce(["newOne"]);
      ruleService.fetchRulesData.mockResolvedValueOnce({ created: true });

      await createNewRuleset("newOne", "base")(dispatch);

      expect(ruleService.createRulesData).toHaveBeenCalledWith("newOne", {});
      warnSpy.mockRestore();
    });

    test("on create failure: dispatches rules.createFail and rethrows (silences console.error)", async () => {
      const dispatch = jest.fn(async (actionOrThunk) => {
        if (typeof actionOrThunk === "function") return actionOrThunk(dispatch);
        return actionOrThunk;
      });

      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      ruleService.createRulesData.mockRejectedValueOnce(new Error("no"));

      await expect(createNewRuleset("newOne")(dispatch)).rejects.toThrow("no");

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.createFail",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("deleteRuleset", () => {
    test("calls deleteRulesData, reloads available, clears selected rules + data, notifies success", async () => {
      const dispatch = jest.fn(async (actionOrThunk) => {
        if (typeof actionOrThunk === "function") return actionOrThunk(dispatch);
        return actionOrThunk;
      });

      ruleService.deleteRulesData.mockResolvedValueOnce({ ok: true });
      ruleService.fetchAvailableRulesets.mockResolvedValueOnce(["remaining"]);

      await deleteRuleset("old")(dispatch);

      expect(ruleService.deleteRulesData).toHaveBeenCalledWith("old");
      expect(ruleService.fetchAvailableRulesets).toHaveBeenCalled();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_AVAILABLE_RULES",
          payload: ["remaining"],
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES",
          payload: null,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_RULES_DATA",
          payload: null,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.deleteSuccess",
            stateType: "success",
          }),
        })
      );
    });

    test("on failure dispatches rules.deleteFail (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      ruleService.deleteRulesData.mockRejectedValueOnce(new Error("no"));

      await deleteRuleset("old")(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "rules.deleteFail",
            stateType: "error",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });
});
