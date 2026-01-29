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

jest.unstable_mockModule("../../../services/eventGroupService", () => ({
    __esModule: true,
    listEventGroupsByCompetition: jest.fn(),
    getEventGroupById: jest.fn(),
    createEventGroup: jest.fn(),
    updateEventGroup: jest.fn(),
    deleteEventGroup: jest.fn(),
    addEventToGroup: jest.fn(),
    removeEventFromGroup: jest.fn(),
}));

jest.unstable_mockModule("../../../i18n", () => ({
    __esModule: true,
    default: { t: (k) => k },
}));

/* -------------------- imports -------------------- */

const eventGroupService = await
import ("../../../services/eventGroupService");

const {
    fetchEventGroupsAsync,
    fetchEventGroupAsync,
    createEventGroupAsync,
    updateEventGroupAsync,
    deleteEventGroupAsync,
    addEventToGroupAsync,
    removeEventFromGroupAsync,
} = await
import ("../eventGroupAsyncActions");

await
import ("../../eventGroupActions.jsx");
await
import ("../../notificationActions.jsx");

describe("eventGroupAsyncActions", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe("fetchEventGroupsAsync", () => {
        test("dispatches SET_EVENT_GROUPS + success notification and returns groups", async() => {
            const dispatch = jest.fn();
            const competitionId = "C1";
            const groups = [{ id: 1 }, { id: 2 }];

            eventGroupService.listEventGroupsByCompetition.mockResolvedValueOnce(groups);

            const result = await fetchEventGroupsAsync(competitionId)(dispatch);

            expect(eventGroupService.listEventGroupsByCompetition).toHaveBeenCalledWith(competitionId);

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_EVENT_GROUPS",
                    payload: groups,
                })
            );

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.fetchedEventGroups",
                        stateType: "success",
                    }),
                })
            );

            expect(result).toEqual(groups);
        });

        test("on failure dispatches failedFetchEventGroups notification", async() => {
            const dispatch = jest.fn();

            eventGroupService.listEventGroupsByCompetition.mockRejectedValueOnce(new Error("boom"));

            const result = await fetchEventGroupsAsync("C1")(dispatch);

            expect(result).toBeUndefined();
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.failedFetchEventGroups",
                        stateType: "error",
                    }),
                })
            );
        });
    });

    describe("fetchEventGroupAsync", () => {
        test("if group exists in store: returns it, does NOT call API, dispatches success notification", async() => {
            const dispatch = jest.fn();
            const getState = jest.fn(() => ({
                eventGroups: {
                    byId: {
                        10: { id: 10, name: "Existing", competitionId: "C1", eventIds: [] },
                    },
                },
            }));

            const result = await fetchEventGroupAsync(10)(dispatch, getState);

            expect(eventGroupService.getEventGroupById).not.toHaveBeenCalled();

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.fetchedEventGroup",
                        stateType: "success",
                    }),
                })
            );

            expect(result).toEqual({ id: 10, name: "Existing", competitionId: "C1", eventIds: [] });
        });

        test("if not in store: calls API, dispatches ADD_GROUP + success notification, returns group", async() => {
            const dispatch = jest.fn();
            const getState = jest.fn(() => ({
                eventGroups: { byId: {} },
            }));

            const group = { id: 99, name: "From API", competitionId: "C9", eventIds: [1, 2] };
            eventGroupService.getEventGroupById.mockResolvedValueOnce(group);

            const result = await fetchEventGroupAsync(99)(dispatch, getState);

            expect(eventGroupService.getEventGroupById).toHaveBeenCalledWith(99);

            // addGroup(group, group.competitionId) -> ADD_GROUP
            // addGroup also adds createdAt internally; don't assert exact value.
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "ADD_GROUP",
                    payload: expect.objectContaining({
                        id: 99,
                        name: "From API",
                        competitionId: "C9",
                        eventIds: [1, 2],
                    }),
                })
            );

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.fetchedEventGroup",
                        stateType: "success",
                    }),
                })
            );

            expect(result).toEqual(group);
        });

        test("on failure dispatches failedFetchEventGroup notification", async() => {
            const dispatch = jest.fn();
            const getState = jest.fn(() => ({ eventGroups: { byId: {} } }));

            eventGroupService.getEventGroupById.mockRejectedValueOnce(new Error("no"));

            const result = await fetchEventGroupAsync(123)(dispatch, getState);

            expect(result).toBeUndefined();
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.failedFetchEventGroup",
                        stateType: "error",
                    }),
                })
            );
        });
    });

    describe("createEventGroupAsync", () => {
        test("calls API, dispatches ADD_GROUP + success notification, returns created", async() => {
            const dispatch = jest.fn();

            const created = {
                id: 5,
                competitionId: "C1",
                name: "Group A",
                description: "Desc",
                eventIds: [1],
            };

            eventGroupService.createEventGroup.mockResolvedValueOnce(created);

            const result = await createEventGroupAsync({
                competitionId: "C1",
                name: "Group A",
                description: "Desc",
                eventIds: [1],
            })(dispatch);

            expect(eventGroupService.createEventGroup).toHaveBeenCalledWith({
                competitionId: "C1",
                name: "Group A",
                description: "Desc",
                eventIds: [1],
            });

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "ADD_GROUP",
                    payload: expect.objectContaining({
                        id: 5,
                        name: "Group A",
                        competitionId: "C1",
                        eventIds: [1],
                    }),
                })
            );

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "eventGroups.created",
                        stateType: "success",
                    }),
                })
            );

            expect(result).toEqual(created);
        });

        test("on failure dispatches failedCreateEventGroup notification", async() => {
            const dispatch = jest.fn();

            eventGroupService.createEventGroup.mockRejectedValueOnce(new Error("no"));

            const result = await createEventGroupAsync({
                competitionId: "C1",
                name: "X",
            })(dispatch);

            expect(result).toBeUndefined();
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.failedCreateEventGroup",
                        stateType: "error",
                    }),
                })
            );
        });
    });

    describe("updateEventGroupAsync", () => {
        test("calls API, dispatches UPDATE_GROUP + success notification, returns updated", async() => {
            const dispatch = jest.fn();

            const updated = { id: 7, competitionId: "C1", name: "Updated", description: "D" };
            eventGroupService.updateEventGroup.mockResolvedValueOnce(updated);

            const result = await updateEventGroupAsync(7, { name: "Updated", description: "D" })(dispatch);

            expect(eventGroupService.updateEventGroup).toHaveBeenCalledWith(7, { name: "Updated", description: "D" });

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "UPDATE_GROUP",
                    payload: expect.objectContaining({
                        groupId: 7,
                        updates: updated,
                    }),
                })
            );

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "eventGroups.updated",
                        stateType: "success",
                    }),
                })
            );

            expect(result).toEqual(updated);
        });

        test("on failure dispatches failedUpdateEventGroup notification", async() => {
            const dispatch = jest.fn();

            eventGroupService.updateEventGroup.mockRejectedValueOnce(new Error("no"));

            const result = await updateEventGroupAsync(1, { name: "x", description: "" })(dispatch);

            expect(result).toBeUndefined();
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.failedUpdateEventGroup",
                        stateType: "error",
                    }),
                })
            );
        });
    });

    describe("deleteEventGroupAsync", () => {
        test("calls API, dispatches DELETE_GROUP + success notification", async() => {
            const dispatch = jest.fn();

            eventGroupService.deleteEventGroup.mockResolvedValueOnce();

            await deleteEventGroupAsync(9)(dispatch);

            expect(eventGroupService.deleteEventGroup).toHaveBeenCalledWith(9);

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "DELETE_GROUP",
                    payload: 9,
                })
            );

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "eventGroups.deleted",
                        stateType: "success",
                    }),
                })
            );
        });

        test("on failure dispatches failedDeleteEventGroup notification", async() => {
            const dispatch = jest.fn();

            eventGroupService.deleteEventGroup.mockRejectedValueOnce(new Error("no"));

            await deleteEventGroupAsync(9)(dispatch);

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.failedDeleteEventGroup",
                        stateType: "error",
                    }),
                })
            );
        });
    });

    describe("addEventToGroupAsync", () => {
        test("calls API, dispatches UPDATE_GROUP + success notification, returns updated group", async() => {
            const dispatch = jest.fn();

            const updated = { id: 3, competitionId: "C1", name: "G", eventIds: [100] };
            eventGroupService.addEventToGroup.mockResolvedValueOnce(updated);

            const result = await addEventToGroupAsync(3, 100)(dispatch);

            expect(eventGroupService.addEventToGroup).toHaveBeenCalledWith(3, 100);

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "UPDATE_GROUP",
                    payload: expect.objectContaining({
                        groupId: 3,
                        updates: updated,
                    }),
                })
            );

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.eventAddedToGroup",
                        stateType: "success",
                    }),
                })
            );

            expect(result).toEqual(updated);
        });

        test("on failure dispatches failedAddEventToGroup notification", async() => {
            const dispatch = jest.fn();

            eventGroupService.addEventToGroup.mockRejectedValueOnce(new Error("no"));

            const result = await addEventToGroupAsync(3, 100)(dispatch);

            expect(result).toBeUndefined();
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.failedAddEventToGroup",
                        stateType: "error",
                    }),
                })
            );
        });
    });

    describe("removeEventFromGroupAsync", () => {
        test("calls API, dispatches UPDATE_GROUP + success notification, returns updated group", async() => {
            const dispatch = jest.fn();

            const updated = { id: 3, competitionId: "C1", name: "G", eventIds: [] };
            eventGroupService.removeEventFromGroup.mockResolvedValueOnce(updated);

            const result = await removeEventFromGroupAsync(3, 100)(dispatch);

            expect(eventGroupService.removeEventFromGroup).toHaveBeenCalledWith(3, 100);

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "UPDATE_GROUP",
                    payload: expect.objectContaining({
                        groupId: 3,
                        updates: updated,
                    }),
                })
            );

            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.eventRemovedFromGroup",
                        stateType: "success",
                    }),
                })
            );

            expect(result).toEqual(updated);
        });

        test("on failure dispatches failedRemoveEventFromGroup notification", async() => {
            const dispatch = jest.fn();

            eventGroupService.removeEventFromGroup.mockRejectedValueOnce(new Error("no"));

            const result = await removeEventFromGroupAsync(3, 100)(dispatch);

            expect(result).toBeUndefined();
            expect(dispatch).toHaveBeenCalledWith(
                expect.objectContaining({
                    type: "SET_NOTIFICATION",
                    payload: expect.objectContaining({
                        message: "notifications.failedRemoveEventFromGroup",
                        stateType: "error",
                    }),
                })
            );
        });
    });
});