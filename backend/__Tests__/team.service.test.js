import { jest, describe, test, expect, beforeEach } from "@jest/globals";

// Mock the database connection before importing the service
const mockDb = {
  query: jest.fn(),
};

jest.unstable_mockModule("../config/databaseConnect.js", () => ({
  default: mockDb,
}));

// Now import the service after mocking
const { default: TeamService } = await import("../Services/Team.js");

describe("TeamService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("create", () => {
    test("should create a new team successfully", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Aqua Stars",
            team_shortname: "AQS",
            team_country_id: "FIN",
            team_comment: "Great team",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const teamData = {
        teamName: "Aqua Stars",
        teamShortName: "AQS",
        country: "FIN",
        comment: "Great team",
        status: true,
        competitionId: 10,
      };

      const result = await TeamService.create(teamData);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO teams"),
        ["Aqua Stars", "AQS", "FIN", "Great team", true, 10]
      );

      expect(result).toEqual({
        id: 1,
        teamName: "Aqua Stars",
        teamShortName: "AQS",
        country: "FIN",
        comment: "Great team",
        status: true,
        competitionId: 10,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should create team with default empty comment and true status", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 2,
            team_name: "Wave Riders",
            team_shortname: "WR",
            team_country_id: "SWE",
            team_comment: "",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.create({
        teamName: "Wave Riders",
        teamShortName: "WR",
        country: "SWE",
        competitionId: 10,
      });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [
        "Wave Riders",
        "WR",
        "SWE",
        "",
        true,
        10,
      ]);

      expect(result.comment).toBe("");
      expect(result.status).toBe(true);
    });
  });

  describe("list", () => {
    test("should list all teams without competitionId filter", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Aqua Stars",
            team_shortname: "AQS",
            team_country_id: "FIN",
            team_comment: "Great team",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
          {
            team_id: 2,
            team_name: "Wave Riders",
            team_shortname: "WR",
            team_country_id: "SWE",
            team_comment: "",
            team_status: true,
            competition_id: 11,
            created_at: "2024-01-02T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.list({});

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("ORDER BY team_name ASC"),
        []
      );

      expect(result).toHaveLength(2);
      expect(result[0].teamName).toBe("Aqua Stars");
      expect(result[1].teamName).toBe("Wave Riders");
    });

    test("should filter teams by competitionId", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Aqua Stars",
            team_shortname: "AQS",
            team_country_id: "FIN",
            team_comment: "Great team",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.list({ competitionId: 10 });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE competition_id = $1"),
        [10]
      );

      expect(result).toHaveLength(1);
      expect(result[0].competitionId).toBe(10);
    });

    test("should return empty array when no teams found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await TeamService.list({});

      expect(result).toEqual([]);
    });
  });

  describe("getById", () => {
    test("should return team by id", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Aqua Stars",
            team_shortname: "AQS",
            team_country_id: "FIN",
            team_comment: "Great team",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.getById(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE team_id = $1"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        teamName: "Aqua Stars",
        teamShortName: "AQS",
        country: "FIN",
        comment: "Great team",
        status: true,
        competitionId: 10,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return null when team not found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await TeamService.getById(999);

      expect(result).toBeNull();
    });

    test("should handle null comment and status", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Test Team",
            team_shortname: "TT",
            team_country_id: "USA",
            team_comment: null,
            team_status: null,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.getById(1);

      expect(result.comment).toBe("");
      expect(result.status).toBe(true);
    });
  });

  describe("update", () => {
    test("should update team with all fields", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Updated Stars",
            team_shortname: "UPS",
            team_country_id: "NOR",
            team_comment: "Updated comment",
            team_status: false,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.update(1, {
        teamName: "Updated Stars",
        teamShortName: "UPS",
        country: "NOR",
        comment: "Updated comment",
        status: false,
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE teams"),
        ["Updated Stars", "UPS", "NOR", "Updated comment", false, 1]
      );

      expect(result.teamName).toBe("Updated Stars");
      expect(result.status).toBe(false);
    });

    test("should handle partial update with only some fields", async () => {
      // First mock getById call
      const getByIdResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Original Name",
            team_shortname: "ON",
            team_country_id: "FIN",
            team_comment: "Original",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(getByIdResult);

      const result = await TeamService.update(1, {
        teamName: "Updated Name",
      });

      expect(result.teamName).toBe("Original Name");
    });

    test("should return current team when no fields to update", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Aqua Stars",
            team_shortname: "AQS",
            team_country_id: "FIN",
            team_comment: "Great team",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.update(1, {});

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE team_id = $1"),
        [1]
      );

      expect(result.teamName).toBe("Aqua Stars");
    });

    test("should return null when updating non-existent team", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await TeamService.update(999, {
        teamName: "Updated",
      });

      expect(result).toBeNull();
    });
  });

  describe("delete", () => {
    test("should delete team and return deleted team data", async () => {
      const mockResult = {
        rows: [
          {
            team_id: 1,
            team_name: "Aqua Stars",
            team_shortname: "AQS",
            team_country_id: "FIN",
            team_comment: "Great team",
            team_status: true,
            competition_id: 10,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await TeamService.delete(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM teams"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        teamName: "Aqua Stars",
        teamShortName: "AQS",
        country: "FIN",
        comment: "Great team",
        status: true,
        competitionId: 10,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return null when deleting non-existent team", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await TeamService.delete(999);

      expect(result).toBeNull();
    });
  });
});
