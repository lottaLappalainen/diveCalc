import { jest, describe, test, expect, beforeEach } from "@jest/globals";

// Mock the database connection before importing the service
const mockDb = {
  query: jest.fn(),
};

jest.unstable_mockModule("../config/databaseConnect.js", () => ({
  default: mockDb,
}));

// Now import the service after mocking
const { default: JudgeService } = await import("../Services/Judge.js");

describe("JudgeService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("create", () => {
    test("should create a new judge successfully", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 1,
            judge_first_name: "John",
            judge_last_name: "Doe",
            judge_team_id: 5,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const judgeData = {
        firstName: "John",
        lastName: "Doe",
        team: 5,
        competitionId: 10,
      };

      const result = await JudgeService.create(judgeData);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO judges"),
        ["John", "Doe", 5, 10]
      );

      expect(result).toEqual({
        id: 1,
        firstName: "John",
        lastName: "Doe",
        team: 5,
        competitionId: 10,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should handle null team when creating judge", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 2,
            judge_first_name: "Jane",
            judge_last_name: "Smith",
            judge_team_id: null,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await JudgeService.create({
        firstName: "Jane",
        lastName: "Smith",
        team: null,
        competitionId: 10,
      });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [
        "Jane",
        "Smith",
        null,
        10,
      ]);

      expect(result.team).toBeNull();
    });

    test("should convert empty string team to null", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 3,
            judge_first_name: "Bob",
            judge_last_name: "Johnson",
            judge_team_id: null,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await JudgeService.create({
        firstName: "Bob",
        lastName: "Johnson",
        team: "",
        competitionId: 10,
      });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [
        "Bob",
        "Johnson",
        null,
        10,
      ]);
    });
  });

  describe("list", () => {
    test("should list all judges when no competitionId provided", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 1,
            judge_first_name: "John",
            judge_last_name: "Doe",
            judge_team_id: 5,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
          {
            judge_id: 2,
            judge_first_name: "Jane",
            judge_last_name: "Smith",
            judge_team_id: 6,
            competition_id: 11,
            created_at: "2024-01-02T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await JudgeService.list();

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("ORDER BY judge_last_name, judge_first_name")
      );

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        firstName: "John",
        lastName: "Doe",
        team: 5,
        competitionId: 10,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should filter judges by competitionId", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 1,
            judge_first_name: "John",
            judge_last_name: "Doe",
            judge_team_id: 5,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await JudgeService.list(10);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE competition_id = $1"),
        [10]
      );

      expect(result).toHaveLength(1);
      expect(result[0].competitionId).toBe(10);
    });

    test("should return empty array when no judges found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await JudgeService.list();

      expect(result).toEqual([]);
    });
  });

  describe("getById", () => {
    test("should return judge by id", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 1,
            judge_first_name: "John",
            judge_last_name: "Doe",
            judge_team_id: 5,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await JudgeService.getById(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE judge_id = $1"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        firstName: "John",
        lastName: "Doe",
        team: 5,
        competitionId: 10,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return null when judge not found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await JudgeService.getById(999);

      expect(result).toBeNull();
    });
  });

  describe("update", () => {
    test("should update judge with all fields", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 1,
            judge_first_name: "John",
            judge_last_name: "Updated",
            judge_team_id: 7,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await JudgeService.update(1, {
        firstName: "John",
        lastName: "Updated",
        team: 7,
        competitionId: 10,
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE judges"),
        [1, "John", "Updated", 7, 10]
      );

      expect(result.lastName).toBe("Updated");
      expect(result.team).toBe(7);
    });

    test("should handle partial update with null fields", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 1,
            judge_first_name: "John",
            judge_last_name: "Doe",
            judge_team_id: 5,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await JudgeService.update(1, {
        firstName: null,
        lastName: "Doe",
        team: 5,
      });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [
        1,
        null,
        "Doe",
        5,
        null,
      ]);
    });

    test("should convert empty string team to null on update", async () => {
      const mockResult = {
        rows: [
          {
            judge_id: 1,
            judge_first_name: "John",
            judge_last_name: "Doe",
            judge_team_id: null,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await JudgeService.update(1, {
        firstName: "John",
        lastName: "Doe",
        team: "",
      });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [
        1,
        "John",
        "Doe",
        null,
        null,
      ]);
    });

    test("should return null when updating non-existent judge", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await JudgeService.update(999, {
        firstName: "John",
        lastName: "Doe",
      });

      expect(result).toBeNull();
    });
  });

  describe("delete", () => {
    test("should delete judge and return deleted id", async () => {
      const mockResult = {
        rows: [{ judge_id: 1 }],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await JudgeService.delete(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM judges"),
        [1]
      );

      expect(result).toEqual({ id: 1 });
    });

    test("should return null when deleting non-existent judge", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await JudgeService.delete(999);

      expect(result).toBeNull();
    });
  });
});
