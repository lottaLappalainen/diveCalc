import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../../../services/axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.unstable_mockModule("../../../services/judgeService", () => ({
  __esModule: true,
  listJudges: jest.fn(),
  createJudge: jest.fn(),
  updateJudgeApi: jest.fn(),
  deleteJudgeApi: jest.fn(),
  listEventJudges: jest.fn(),
  assignEventJudge: jest.fn(),
  updateEventJudge: jest.fn(),
  removeEventJudge: jest.fn(),
  listJudgeEvents: jest.fn(),
  saveEventJudgesBulk: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
  __esModule: true,
  default: { t: (k) => k },
}));

const judgeService = await import("../../../services/judgeService");

const {
  fetchJudgesAsync,
  createJudgeAsync,
  updateJudgeAsync,
  deleteJudgeAsync,
  fetchEventJudgesAsync,
  assignJudgeToEventAsync,
  updateEventJudgeAsync,
  removeEventJudgeAsync,
  setEventJudgesBulkAsync,
} = await import("../judgeAsyncActions");

await import("../../judgeActions.jsx");
await import("../../eventActions.jsx");
await import("../../notificationActions.jsx");

describe("judgeAsyncActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("fetchJudgesAsync", () => {
    test("uses competitionId from state, dispatches SET_JUDGES + success notification", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C1" } },
      }));

      const judges = [{ id: 1 }, { id: 2 }];
      judgeService.listJudges.mockResolvedValueOnce(judges);

      await fetchJudgesAsync()(dispatch, getState);

      expect(judgeService.listJudges).toHaveBeenCalledWith("C1");

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_JUDGES",
          payload: judges,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedJudges",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedFetchJudges (silences console.error)", async () => {
      const dispatch = jest.fn();
      const getState = jest.fn(() => ({
        competition: { currentCompetition: { id: "C1" } },
      }));

      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      judgeService.listJudges.mockRejectedValueOnce(new Error("boom"));

      await fetchJudgesAsync()(dispatch, getState);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedFetchJudges",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("createJudgeAsync", () => {
    test("dispatches ADD_JUDGE + success notification when created", async () => {
      const dispatch = jest.fn();

      const created = { id: 10, firstName: "A" };
      judgeService.createJudge.mockResolvedValueOnce(created);

      await createJudgeAsync({ firstName: "A" })(dispatch);

      expect(judgeService.createJudge).toHaveBeenCalled();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "ADD_JUDGE",
          payload: expect.objectContaining({
            id: 10,
            firstName: "A",
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.judgeCreated",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedCreateJudge (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      judgeService.createJudge.mockRejectedValueOnce(new Error("no"));

      await createJudgeAsync({})(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedCreateJudge",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("updateJudgeAsync", () => {
    test("dispatches UPDATE_JUDGE + success notification when updated", async () => {
      const dispatch = jest.fn();

      const updated = { id: 5, firstName: "New" };
      judgeService.updateJudgeApi.mockResolvedValueOnce(updated);

      await updateJudgeAsync(5, { firstName: "New" })(dispatch);

      expect(judgeService.updateJudgeApi).toHaveBeenCalledWith(5, { firstName: "New" });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_JUDGE",
          payload: expect.objectContaining({
            judgeId: 5,
            updates: updated,
          }),
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.judgeUpdated",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedUpdateJudge (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      judgeService.updateJudgeApi.mockRejectedValueOnce(new Error("no"));

      await updateJudgeAsync(1, { firstName: "x" })(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedUpdateJudge",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("deleteJudgeAsync", () => {
    test("dispatches DELETE_JUDGE + success notification when ok", async () => {
      const dispatch = jest.fn();

      judgeService.deleteJudgeApi.mockResolvedValueOnce(true);

      await deleteJudgeAsync(9)(dispatch);

      expect(judgeService.deleteJudgeApi).toHaveBeenCalledWith(9);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "DELETE_JUDGE",
          payload: 9,
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.judgeDeleted",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedDeleteJudge (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      judgeService.deleteJudgeApi.mockRejectedValueOnce(new Error("no"));

      await deleteJudgeAsync(9)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedDeleteJudge",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("fetchEventJudgesAsync", () => {
    test("dispatches UPDATE_EVENT({judges}) + success notification", async () => {
      const dispatch = jest.fn();

      const judges = [{ assignmentId: 1 }, { assignmentId: 2 }];
      judgeService.listEventJudges.mockResolvedValueOnce(judges);

      await fetchEventJudgesAsync(100)(dispatch);

      expect(judgeService.listEventJudges).toHaveBeenCalledWith(100);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: {
            eventId: 100,
            updates: { judges },
          },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.fetchedEventJudges",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedLoadEventJudges (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      judgeService.listEventJudges.mockRejectedValueOnce(new Error("no"));

      await fetchEventJudgesAsync(100)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedLoadEventJudges",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("assignJudgeToEventAsync", () => {
    test("dispatches UPDATE_EVENT({judges}) + success notification and returns judges", async () => {
      const dispatch = jest.fn();

      const updatedJudges = [{ assignmentId: 1 }];
      judgeService.assignEventJudge.mockResolvedValueOnce(updatedJudges);

      const res = await assignJudgeToEventAsync(1, {
        competitionId: "C1",
        judgeId: 50,
        seatNumber: 2,
        role: "JUDGE",
        isHeadJudge: false,
      })(dispatch);

      expect(judgeService.assignEventJudge).toHaveBeenCalledWith(1, {
        competitionId: "C1",
        judgeId: 50,
        seatNumber: 2,
        role: "JUDGE",
        isHeadJudge: false,
      });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: {
            eventId: 1,
            updates: { judges: updatedJudges },
          },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.judgeAssignedToEvent",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );

      expect(res).toEqual(updatedJudges);
    });

    test("on 409 message uses seatOrJudgeTaken + rethrows", async () => {
      const dispatch = jest.fn();
      judgeService.assignEventJudge.mockRejectedValueOnce(new Error("409 Conflict"));

      await expect(
        assignJudgeToEventAsync(1, { competitionId: "C1", judgeId: 1 })(dispatch)
      ).rejects.toThrow("409 Conflict");

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.seatOrJudgeTaken",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on backend error uses err.response.data.error + rethrows", async () => {
      const dispatch = jest.fn();
      judgeService.assignEventJudge.mockRejectedValueOnce({
        response: { data: { error: "Backend says no" } },
      });

      await expect(
        assignJudgeToEventAsync(1, { competitionId: "C1", judgeId: 1 })(dispatch)
      ).rejects.toBeTruthy();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Backend says no",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("updateEventJudgeAsync", () => {
    test("dispatches UPDATE_EVENT({judges: updated}) + success notification", async () => {
      const dispatch = jest.fn();

      const updatedPanel = [{ assignmentId: 1, seatNumber: 3 }];
      judgeService.updateEventJudge.mockResolvedValueOnce(updatedPanel);

      await updateEventJudgeAsync(10, 99, { seatNumber: 3 })(dispatch);

      expect(judgeService.updateEventJudge).toHaveBeenCalledWith(10, 99, { seatNumber: 3 });

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: {
            eventId: 10,
            updates: { judges: updatedPanel },
          },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.assignmentUpdated",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on 409 message uses seatOrJudgeTaken (no throw)", async () => {
      const dispatch = jest.fn();
      judgeService.updateEventJudge.mockRejectedValueOnce(new Error("409 Conflict"));

      await updateEventJudgeAsync(10, 99, { seatNumber: 1 })(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.seatOrJudgeTaken",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on backend error uses err.response.data.error (no throw)", async () => {
      const dispatch = jest.fn();
      judgeService.updateEventJudge.mockRejectedValueOnce({
        response: { data: { error: "Bad assignment" } },
      });

      await updateEventJudgeAsync(10, 99, { seatNumber: 1 })(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Bad assignment",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );
    });
  });

  describe("removeEventJudgeAsync", () => {
    test("dispatches UPDATE_EVENT({judges}) + success notification", async () => {
      const dispatch = jest.fn();

      const judges = [{ assignmentId: 1 }];
      judgeService.removeEventJudge.mockResolvedValueOnce(judges);

      await removeEventJudgeAsync(10, 77)(dispatch);

      expect(judgeService.removeEventJudge).toHaveBeenCalledWith(10, 77);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: {
            eventId: 10,
            updates: { judges },
          },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.assignmentRemoved",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on failure dispatches failedRemoveAssignment (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      judgeService.removeEventJudge.mockRejectedValueOnce(new Error("no"));

      await removeEventJudgeAsync(10, 77)(dispatch);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.failedRemoveAssignment",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe("setEventJudgesBulkAsync", () => {
    test("dispatches UPDATE_EVENT({judges: panel}) + success notification", async () => {
      const dispatch = jest.fn();

      const panel = [{ assignmentId: 1 }];
      judgeService.saveEventJudgesBulk.mockResolvedValueOnce(panel);

      await setEventJudgesBulkAsync(55, "C1", [{ judgeId: 1 }])(dispatch);

      expect(judgeService.saveEventJudgesBulk).toHaveBeenCalledWith(55, "C1", [{ judgeId: 1 }]);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "UPDATE_EVENT",
          payload: {
            eventId: 55,
            updates: { judges: panel },
          },
        })
      );

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "notifications.savedEventJudgesBulk",
            stateType: "success",
            requestStatus: "idle",
          }),
        })
      );
    });

    test("on backend error dispatches error msg and rethrows (silences console.error)", async () => {
      const dispatch = jest.fn();
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      judgeService.saveEventJudgesBulk.mockRejectedValueOnce({
        response: { data: { error: "Bulk failed" } },
      });

      await expect(setEventJudgesBulkAsync(55, "C1", [])(dispatch)).rejects.toBeTruthy();

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "SET_NOTIFICATION",
          payload: expect.objectContaining({
            message: "Bulk failed",
            stateType: "error",
            requestStatus: "idle",
          }),
        })
      );

      consoleSpy.mockRestore();
    });
  });
});
