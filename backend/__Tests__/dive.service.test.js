import { jest, describe, test, expect, beforeEach } from "@jest/globals";

// Mock the database connection before importing the service
const mockDb = {
  query: jest.fn(),
};

jest.unstable_mockModule("../config/databaseConnect.js", () => ({
  default: mockDb,
}));

// Now import the service after mocking
const { default: DiveService } = await import("../Services/Dive.js");

describe("DiveService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("listForDiver", () => {
    test("should list all dives for a specific event and participant", async () => {
      const mockResult = {
        rows: [
          {
            dive_id: 1,
            event_id: 10,
            participant_id: 5,
            dive_number: 1,
            dive_code: "103B",
            dive_height: 3,
            dive_difficulty: 1.7,
            dive_description: "Forward somersault",
            dive_groups: "1",
            dive_directions: "Forward",
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
          {
            dive_id: 2,
            event_id: 10,
            participant_id: 5,
            dive_number: 2,
            dive_code: "201B",
            dive_height: 3,
            dive_difficulty: 1.8,
            dive_description: "Back dive",
            dive_groups: "2",
            dive_directions: "Back",
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await DiveService.listForDiver(10, 5);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE event_id = $1"),
        [10, 5]
      );

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        eventId: 10,
        participantId: 5,
        diveNumber: 1,
        diveCode: "103B",
        diveHeight: 3,
        diveDifficulty: 1.7,
        diveDescription: "Forward somersault",
        diveGroups: "1",
        diveDirections: "Forward",
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return empty array when no dives found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await DiveService.listForDiver(10, 5);

      expect(result).toEqual([]);
    });

    test("should order by dive_number and dive_id", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      await DiveService.listForDiver(10, 5);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("ORDER BY dive_number ASC, dive_id ASC"),
        expect.any(Array)
      );
    });
  });

  describe("replaceForDiver", () => {
    test("should delete old dives and insert new ones", async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [] }) // DELETE
        .mockResolvedValueOnce({
          // INSERT
          rows: [
            {
              dive_id: 1,
              event_id: 10,
              participant_id: 5,
              dive_number: 1,
              dive_code: "103B",
              dive_height: 3,
              dive_difficulty: 1.7,
              dive_description: "Forward somersault",
              dive_groups: "1",
              dive_directions: "Forward",
              created_at: "2024-01-01T10:00:00.000Z",
              updated_at: "2024-01-01T10:00:00.000Z",
            },
          ],
        })
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      const dives = [
        {
          diveNumber: 1,
          diveCode: "103B",
          diveHeight: 3,
          diveDifficulty: 1.7,
          diveDescription: "Forward somersault",
          diveGroups: "1",
          diveDirections: "Forward",
        },
      ];

      const result = await DiveService.replaceForDiver(10, 5, dives);

      expect(mockDb.query).toHaveBeenCalledWith("BEGIN");
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM dives"),
        [10, 5]
      );
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO dives"),
        expect.any(Array)
      );
      expect(mockDb.query).toHaveBeenCalledWith("COMMIT");

      expect(result).toHaveLength(1);
      expect(result[0].diveCode).toBe("103B");
    });

    test("should handle empty dives array by deleting all dives", async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [] }) // DELETE
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      const result = await DiveService.replaceForDiver(10, 5, []);

      expect(mockDb.query).toHaveBeenCalledWith("BEGIN");
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM dives"),
        [10, 5]
      );
      expect(mockDb.query).toHaveBeenCalledWith("COMMIT");

      expect(result).toEqual([]);
    });

    test("should auto-number dives when diveNumber not provided", async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [] }) // DELETE
        .mockResolvedValueOnce({
          // INSERT
          rows: [
            {
              dive_id: 1,
              event_id: 10,
              participant_id: 5,
              dive_number: 1,
              dive_code: "103B",
              dive_height: 3,
              dive_difficulty: 1.7,
              dive_description: null,
              dive_groups: null,
              dive_directions: null,
              created_at: "2024-01-01T10:00:00.000Z",
              updated_at: "2024-01-01T10:00:00.000Z",
            },
            {
              dive_id: 2,
              event_id: 10,
              participant_id: 5,
              dive_number: 2,
              dive_code: "201B",
              dive_height: 3,
              dive_difficulty: 1.8,
              dive_description: null,
              dive_groups: null,
              dive_directions: null,
              created_at: "2024-01-01T10:00:00.000Z",
              updated_at: "2024-01-01T10:00:00.000Z",
            },
          ],
        })
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      const dives = [
        { diveCode: "103B", diveHeight: 3, diveDifficulty: 1.7 },
        { diveCode: "201B", diveHeight: 3, diveDifficulty: 1.8 },
      ];

      const result = await DiveService.replaceForDiver(10, 5, dives);

      expect(result[0].diveNumber).toBe(1);
      expect(result[1].diveNumber).toBe(2);
    });

    test("should handle empty strings and null values correctly", async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [] }) // DELETE
        .mockResolvedValueOnce({
          // INSERT
          rows: [
            {
              dive_id: 1,
              event_id: 10,
              participant_id: 5,
              dive_number: 1,
              dive_code: "103B",
              dive_height: null,
              dive_difficulty: null,
              dive_description: null,
              dive_groups: null,
              dive_directions: null,
              created_at: "2024-01-01T10:00:00.000Z",
              updated_at: "2024-01-01T10:00:00.000Z",
            },
          ],
        })
        .mockResolvedValueOnce({ rows: [] }); // COMMIT

      const dives = [
        {
          diveCode: "103B",
          diveHeight: "",
          diveDifficulty: null,
          diveDescription: null,
          diveGroups: null,
          diveDirections: null,
        },
      ];

      const result = await DiveService.replaceForDiver(10, 5, dives);

      expect(result[0].diveHeight).toBeNull();
      expect(result[0].diveDifficulty).toBeNull();
    });

    test("should rollback on error", async () => {
      mockDb.query
        .mockResolvedValueOnce({ rows: [] }) // BEGIN
        .mockResolvedValueOnce({ rows: [] }) // DELETE
        .mockRejectedValueOnce(new Error("Database error")) // INSERT fails
        .mockResolvedValueOnce({ rows: [] }); // ROLLBACK

      const dives = [{ diveCode: "103B" }];

      await expect(DiveService.replaceForDiver(10, 5, dives)).rejects.toThrow(
        "Database error"
      );

      expect(mockDb.query).toHaveBeenCalledWith("ROLLBACK");
    });
  });

  describe("deleteForDiver", () => {
    test("should delete all dives for a diver in an event", async () => {
      const mockResult = {
        rows: [
          {
            dive_id: 1,
            event_id: 10,
            participant_id: 5,
            dive_number: 1,
            dive_code: "103B",
            dive_height: 3,
            dive_difficulty: 1.7,
            dive_description: null,
            dive_groups: null,
            dive_directions: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await DiveService.deleteForDiver(10, 5);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM dives"),
        [10, 5]
      );

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(1);
    });

    test("should return empty array when no dives to delete", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await DiveService.deleteForDiver(10, 5);

      expect(result).toEqual([]);
    });
  });

  describe("getById", () => {
    test("should return dive by id", async () => {
      const mockResult = {
        rows: [
          {
            dive_id: 1,
            event_id: 10,
            participant_id: 5,
            dive_number: 1,
            dive_code: "103B",
            dive_height: 3,
            dive_difficulty: 1.7,
            dive_description: "Forward somersault",
            dive_groups: "1",
            dive_directions: "Forward",
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await DiveService.getById(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE dive_id = $1"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        eventId: 10,
        participantId: 5,
        diveNumber: 1,
        diveCode: "103B",
        diveHeight: 3,
        diveDifficulty: 1.7,
        diveDescription: "Forward somersault",
        diveGroups: "1",
        diveDirections: "Forward",
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return null when dive not found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await DiveService.getById(999);

      expect(result).toBeNull();
    });
  });

  describe("updateById", () => {
    test("should update dive with all fields", async () => {
      const mockResult = {
        rows: [
          {
            dive_id: 1,
            event_id: 10,
            participant_id: 5,
            dive_number: 2,
            dive_code: "201B",
            dive_height: 5,
            dive_difficulty: 2.0,
            dive_description: "Updated dive",
            dive_groups: "2",
            dive_directions: "Back",
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await DiveService.updateById(1, {
        diveNumber: 2,
        diveCode: "201B",
        diveHeight: 5,
        diveDifficulty: 2.0,
        diveDescription: "Updated dive",
        diveGroups: "2",
        diveDirections: "Back",
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE dives"),
        expect.any(Array)
      );

      expect(result.diveCode).toBe("201B");
      expect(result.diveNumber).toBe(2);
      expect(result.diveDifficulty).toBe(2.0);
    });

    test("should handle partial update with only diveCode", async () => {
      const mockResult = {
        rows: [
          {
            dive_id: 1,
            event_id: 10,
            participant_id: 5,
            dive_number: 1,
            dive_code: "105B",
            dive_height: 3,
            dive_difficulty: 1.7,
            dive_description: "Forward somersault",
            dive_groups: "1",
            dive_directions: "Forward",
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await DiveService.updateById(1, {
        diveCode: "105B",
      });

      expect(result.diveCode).toBe("105B");
      expect(result.diveNumber).toBe(1);
    });

    test("should handle empty string values as null", async () => {
      const mockResult = {
        rows: [
          {
            dive_id: 1,
            event_id: 10,
            participant_id: 5,
            dive_number: 1,
            dive_code: "103B",
            dive_height: null,
            dive_difficulty: null,
            dive_description: null,
            dive_groups: null,
            dive_directions: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await DiveService.updateById(1, {
        diveHeight: "",
        diveDifficulty: "",
      });

      // Verify that the query was called with null values
      const callArgs = mockDb.query.mock.calls[0];
      expect(callArgs[1]).toContain(null);
    });

    test("should return current dive when no fields to update", async () => {
      const mockResult = {
        rows: [
          {
            dive_id: 1,
            event_id: 10,
            participant_id: 5,
            dive_number: 1,
            dive_code: "103B",
            dive_height: 3,
            dive_difficulty: 1.7,
            dive_description: null,
            dive_groups: null,
            dive_directions: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await DiveService.updateById(1, {});

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE dive_id = $1"),
        [1]
      );

      expect(result.diveCode).toBe("103B");
    });

    test("should return null when updating non-existent dive", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await DiveService.updateById(999, {
        diveCode: "999Z",
      });

      expect(result).toBeNull();
    });
  });
});
