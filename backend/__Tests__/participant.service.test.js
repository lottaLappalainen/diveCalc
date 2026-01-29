import { jest, describe, test, expect, beforeEach } from "@jest/globals";

// Mock the database connection before importing the service
const mockDb = {
  query: jest.fn(),
};

jest.unstable_mockModule("../config/databaseConnect.js", () => ({
  default: mockDb,
}));

// Now import the service after mocking
const { default: ParticipantService } = await import(
  "../Services/Participant.js"
);

describe("ParticipantService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("create", () => {
    test("should create a new participant successfully", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: "Great diver",
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const participantData = {
        firstName: "Alice",
        lastName: "Johnson",
        dateOfBirth: "2005-06-15",
        gender: "F",
        licenseNumber: "LIC123",
        comment: "Great diver",
        allowedToCompete: true,
        team: 5,
        competitionId: 10,
      };

      const result = await ParticipantService.create(participantData);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO participants"),
        [
          10,
          "Alice",
          "Johnson",
          "2005-06-15",
          "F",
          "LIC123",
          "Great diver",
          true,
          5,
          null,
        ]
      );

      expect(result).toEqual({
        id: 1,
        competitionId: 10,
        firstName: "Alice",
        lastName: "Johnson",
        dateOfBirth: "2005-06-15",
        gender: "F",
        licenseNumber: "LIC123",
        comment: "Great diver",
        allowedToCompete: true,
        team: 5,
        secondaryTeam: null,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should create participant with birthYear and birthMonth", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 2,
            competition_id: 10,
            part_first_name: "Bob",
            part_last_name: "Smith",
            part_date_of_birth: "2006-03-01",
            part_gender: "M",
            part_license_number: null,
            part_comment: null,
            part_status: true,
            part_team_id: null,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.create({
        firstName: "Bob",
        lastName: "Smith",
        birthYear: 2006,
        birthMonth: 3,
        gender: "M",
        competitionId: 10,
      });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [
        10,
        "Bob",
        "Smith",
        "2006-03-01",
        "M",
        null,
        null,
        true,
        null,
        null,
      ]);

      expect(result.dateOfBirth).toBe("2006-03-01");
    });

    test("should handle team normalization (empty string to null)", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 3,
            competition_id: 10,
            part_first_name: "Charlie",
            part_last_name: "Brown",
            part_date_of_birth: "2007-01-01",
            part_gender: "M",
            part_license_number: null,
            part_comment: null,
            part_status: true,
            part_team_id: null,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await ParticipantService.create({
        firstName: "Charlie",
        lastName: "Brown",
        dateOfBirth: "2007-01-01",
        gender: "M",
        team: "",
        secondaryTeam: "",
        competitionId: 10,
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([null, null])
      );
    });

    test("should throw error when competitionId is missing", async () => {
      await expect(
        ParticipantService.create({
          firstName: "Test",
          lastName: "User",
        })
      ).rejects.toThrow("competitionId is required");
    });
  });

  describe("list", () => {
    test("should list all participants with default limit and offset", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: "Great diver",
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.list();

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("ORDER BY part_last_name ASC"),
        [100, 0]
      );

      expect(result).toHaveLength(1);
      expect(result[0].firstName).toBe("Alice");
    });

    test("should filter participants by search query", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: null,
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.list({ q: "Alice" });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("part_first_name ILIKE"),
        ["%Alice%", 100, 0]
      );

      expect(result[0].firstName).toBe("Alice");
    });

    test("should filter participants by team", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: null,
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.list({ team: 5 });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining(
          "part_team_id = $1 OR part_secondary_team_id = $1"
        ),
        [5, 100, 0]
      );

      expect(result[0].team).toBe(5);
    });

    test("should filter participants by competitionId", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: null,
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.list({ competitionId: 10 });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("competition_id = $1"),
        [10, 100, 0]
      );

      expect(result[0].competitionId).toBe(10);
    });

    test("should handle custom limit and offset", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      await ParticipantService.list({ limit: 50, offset: 25 });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [50, 25]);
    });

    test("should return empty array when no participants found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await ParticipantService.list();

      expect(result).toEqual([]);
    });
  });

  describe("getById", () => {
    test("should return participant by id", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: "Great diver",
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.getById(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE part_id = $1"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        competitionId: 10,
        firstName: "Alice",
        lastName: "Johnson",
        dateOfBirth: "2005-06-15",
        gender: "F",
        licenseNumber: "LIC123",
        comment: "Great diver",
        allowedToCompete: true,
        team: 5,
        secondaryTeam: null,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return null when participant not found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await ParticipantService.getById(999);

      expect(result).toBeNull();
    });
  });

  describe("update", () => {
    test("should update participant with all fields", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Updated",
            part_date_of_birth: "2005-07-20",
            part_gender: "F",
            part_license_number: "NEW123",
            part_comment: "Updated comment",
            part_status: false,
            part_team_id: 6,
            part_secondary_team_id: 7,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.update(1, {
        firstName: "Alice",
        lastName: "Updated",
        dateOfBirth: "2005-07-20",
        gender: "F",
        licenseNumber: "NEW123",
        comment: "Updated comment",
        allowedToCompete: false,
        team: 6,
        secondaryTeam: 7,
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE participants"),
        expect.any(Array)
      );

      expect(result.lastName).toBe("Updated");
      expect(result.team).toBe(6);
      expect(result.allowedToCompete).toBe(false);
    });

    test("should handle partial update with only firstName", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "UpdatedName",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: "Great diver",
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.update(1, {
        firstName: "UpdatedName",
      });

      expect(result.firstName).toBe("UpdatedName");
      expect(result.lastName).toBe("Johnson");
    });

    test("should return null when updating non-existent participant", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await ParticipantService.update(999, {
        firstName: "Test",
      });

      expect(result).toBeNull();
    });
  });

  describe("delete", () => {
    test("should delete participant and return deleted data", async () => {
      const mockResult = {
        rows: [
          {
            part_id: 1,
            competition_id: 10,
            part_first_name: "Alice",
            part_last_name: "Johnson",
            part_date_of_birth: "2005-06-15",
            part_gender: "F",
            part_license_number: "LIC123",
            part_comment: "Great diver",
            part_status: true,
            part_team_id: 5,
            part_secondary_team_id: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ParticipantService.delete(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM participants"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        competitionId: 10,
        firstName: "Alice",
        lastName: "Johnson",
        dateOfBirth: "2005-06-15",
        gender: "F",
        licenseNumber: "LIC123",
        comment: "Great diver",
        allowedToCompete: true,
        team: 5,
        secondaryTeam: null,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return null when deleting non-existent participant", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await ParticipantService.delete(999);

      expect(result).toBeNull();
    });
  });
});
