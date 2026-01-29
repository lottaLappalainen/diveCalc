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
  toYearMonthUTC: jest.fn(() => ({ birthYear: 2000, birthMonth: 5 })),
  yearMonthToDateOnly: jest.fn(() => "2000-05-01"),
}));

const API = (await import("../axios")).default;
const { toYearMonthUTC, yearMonthToDateOnly } = await import("../../utils/date");

const {
  listParticipants,
  getParticipant,
  createParticipant,
  updateParticipantApi,
  deleteParticipantApi,
  importParticipants,
} = await import("../participantService");

describe("participantService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("listParticipants -> GET /api/participants with params and maps to UI", async () => {
    API.get.mockResolvedValueOnce({
      data: {
        participants: [
          {
            id: 1,
            competitionId: 9,
            firstName: "A",
            lastName: "B",
            dateOfBirth: "2000-05-01",
            gender: "M",
            licenseNumber: "LIC",
            comment: "",
            allowedToCompete: true,
            team: "2",
            secondaryTeam: "",
            createdAt: "t1",
            updatedAt: "t2",
          },
        ],
      },
    });

    const res = await listParticipants({ competitionId: 9, q: "x" });

    expect(API.get).toHaveBeenCalledWith("/api/participants", {
      params: { competitionId: 9, q: "x" },
    });

    // mapping: adds birthYear/birthMonth, coerces team, secondaryTeam -> null
    expect(toYearMonthUTC).toHaveBeenCalledWith("2000-05-01");
    expect(res).toEqual([
      expect.objectContaining({
        id: 1,
        competitionId: 9,
        firstName: "A",
        lastName: "B",
        dateOfBirth: "2000-05-01",
        birthYear: 2000,
        birthMonth: 5,
        team: 2,
        secondaryTeam: null,
        allowedToCompete: true,
      }),
    ]);
  });

  test("listParticipants -> returns [] if participants missing", async () => {
    API.get.mockResolvedValueOnce({ data: {} });
    await expect(listParticipants({})).resolves.toEqual([]);
  });

  test("getParticipant -> GET /api/participants/:id and maps to UI", async () => {
    API.get.mockResolvedValueOnce({
      data: {
        participant: {
          id: 7,
          firstName: "Sang",
          lastName: "Nguyen",
          dateOfBirth: null,
          team: null,
          secondaryTeam: "3",
        },
      },
    });

    const res = await getParticipant(7);

    expect(API.get).toHaveBeenCalledWith("/api/participants/7");
    expect(toYearMonthUTC).toHaveBeenCalledWith(null);

    expect(res).toEqual(
      expect.objectContaining({
        id: 7,
        firstName: "Sang",
        lastName: "Nguyen",
        dateOfBirth: null,
        birthYear: 2000, // from mocked toYearMonthUTC
        birthMonth: 5,
        team: null,
        secondaryTeam: 3,
        // defaults
        comment: "",
        allowedToCompete: true,
      })
    );
  });

  test("createParticipant -> POST /api/participants with mapped payload; prefers birthYear/birthMonth", async () => {
    API.post.mockResolvedValueOnce({
      data: {
        participant: {
          id: 11,
          competitionId: 1,
          firstName: "A",
          lastName: "B",
          dateOfBirth: "2000-05-01",
          team: 2,
          secondaryTeam: null,
        },
      },
    });

    const input = {
      competitionId: 1,
      firstName: "A",
      lastName: "B",
      birthYear: 2000,
      birthMonth: 5,
      team: "2",
      secondaryTeam: "",
      comment: undefined,
      allowedToCompete: true,
    };

    const res = await createParticipant(input);

    // yearMonthToDateOnly used when birthYear+birthMonth provided
    expect(yearMonthToDateOnly).toHaveBeenCalledWith(2000, 5);

    expect(API.post).toHaveBeenCalledWith(
      "/api/participants",
      expect.objectContaining({
        competitionId: 1,
        firstName: "A",
        lastName: "B",
        dateOfBirth: "2000-05-01",
        team: 2,
        secondaryTeam: null,
        allowedToCompete: true,
      })
    );

    const sentPayload = API.post.mock.calls[0][1];
    expect(Object.prototype.hasOwnProperty.call(sentPayload, "comment")).toBe(true);
    expect([ "", null ].includes(sentPayload.comment)).toBe(true);

    expect(res).toEqual(
      expect.objectContaining({
        id: 11,
        birthYear: 2000,
        birthMonth: 5,
        team: 2,
        secondaryTeam: null,
      })
    );
  });

  test("updateParticipantApi -> PUT /api/participants/:id with mapped payload", async () => {
    API.put.mockResolvedValueOnce({
      data: { participant: { id: 5, firstName: "Updated", dateOfBirth: "2000-05-01" } },
    });

    const res = await updateParticipantApi(5, {
      firstName: "Updated",
      birthYear: 2000,
      birthMonth: 5,
      team: "",
      secondaryTeam: "4",
    });

    expect(yearMonthToDateOnly).toHaveBeenCalledWith(2000, 5);

    expect(API.put).toHaveBeenCalledWith(
      "/api/participants/5",
      expect.objectContaining({
        firstName: "Updated",
        dateOfBirth: "2000-05-01",
        team: null,
        secondaryTeam: 4,
      })
    );

    expect(res).toEqual(
      expect.objectContaining({
        id: 5,
        firstName: "Updated",
        birthYear: 2000,
        birthMonth: 5,
        team: null,
        secondaryTeam: null, // comes from response mapping if missing -> null
      })
    );
  });

  test("deleteParticipantApi -> DELETE /api/participants/:id and maps deleted participant", async () => {
    API.delete.mockResolvedValueOnce({
      data: { participant: { id: 9, firstName: "Gone", dateOfBirth: "2000-05-01", team: "1" } },
    });

    const res = await deleteParticipantApi(9);

    expect(API.delete).toHaveBeenCalledWith("/api/participants/9");
    expect(res).toEqual(
      expect.objectContaining({
        id: 9,
        firstName: "Gone",
        team: 1,
        birthYear: 2000,
        birthMonth: 5,
      })
    );
  });

  test("importParticipants -> POST /api/participants/import with normalized participants; returns mapped list", async () => {
    API.post.mockResolvedValueOnce({
      data: {
        participants: [
          { id: 1, firstName: "A", dateOfBirth: "2000-05-01", team: "2" },
          { id: 2, firstName: "B", dateOfBirth: null, team: "" },
        ],
      },
    });

    const rows = [
      { firstName: "A", birthYear: 2000, birthMonth: 5, team: "2", secondaryTeam: "" },
      { firstName: "B", dateOfBirth: null, team: "" },
    ];

    const res = await importParticipants(rows);

    // It normalizes each participant before sending
    expect(API.post).toHaveBeenCalledWith("/api/participants/import", {
      participants: expect.any(Array),
    });

    const sent = API.post.mock.calls[0][1].participants;
    // first row should have dateOfBirth from yearMonthToDateOnly and numeric teams
    expect(sent[0]).toEqual(
      expect.objectContaining({
        firstName: "A",
        dateOfBirth: "2000-05-01",
        team: 2,
        secondaryTeam: null,
      })
    );

    // returned rows mapped to UI (coercion + birthYear/birthMonth)
    expect(res).toEqual([
      expect.objectContaining({ id: 1, firstName: "A", team: 2, birthYear: 2000, birthMonth: 5 }),
      expect.objectContaining({ id: 2, firstName: "B", team: null }),
    ]);
  });

  test("importParticipants -> returns [] if backend returns no participants", async () => {
    API.post.mockResolvedValueOnce({ data: {} });
    await expect(importParticipants([{ firstName: "X" }])).resolves.toEqual([]);
  });
});
