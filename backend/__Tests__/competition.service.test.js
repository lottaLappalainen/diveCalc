import { jest, describe, test, expect, beforeEach } from "@jest/globals";

// Mock the database connection before importing the service
const mockDb = {
  query: jest.fn(),
};

jest.unstable_mockModule("../config/databaseConnect.js", () => ({
  default: mockDb,
}));

// Now import the service after mocking
const { default: CompetitionService } = await import(
  "../Services/Competition.js"
);

describe("CompetitionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("create", () => {
    test("should create a new competition successfully", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Test Competition",
            comp_startdate: "2024-01-01",
            comp_enddate: "2024-01-07",
            comp_location: "Test Location",
            comp_manager: "Test Manager",
            comp_webidentifier: "test-comp-2024",
            comp_ruleset: "world_aquatics",
            comp_status: true,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const competitionData = {
        name: "Test Competition",
        startDate: "2024-01-01",
        endDate: "2024-01-07",
        location: "Test Location",
        manager: "Test Manager",
        webId: "test-comp-2024",
        ruleset: "world_aquatics",
        status: true,
      };

      const result = await CompetitionService.create(competitionData);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO competitions"),
        [
          "Test Competition",
          "2024-01-01",
          "2024-01-07",
          "Test Location",
          "Test Manager",
          "test-comp-2024",
          "world_aquatics",
          true,
        ]
      );

      expect(result).toEqual({
        id: 1,
        name: "Test Competition",
        startDate: "2024-01-01",
        endDate: "2024-01-07",
        location: "Test Location",
        manager: "Test Manager",
        webId: "test-comp-2024",
        ruleset: "world_aquatics",
        status: true,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should create competition with default values", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Minimal Competition",
            comp_startdate: null,
            comp_enddate: null,
            comp_location: null,
            comp_manager: null,
            comp_webidentifier: null,
            comp_ruleset: "world_aquatics", // Default value
            comp_status: false, // Default value
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await CompetitionService.create({
        name: "Minimal Competition",
      });

      expect(result.ruleset).toBe("world_aquatics");
      expect(result.status).toBe(false);
    });
  });

  describe("list", () => {
    test("should return all competitions ordered by start date", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "First Competition",
            comp_startdate: "2024-01-01",
            comp_enddate: "2024-01-07",
            comp_location: "Location 1",
            comp_manager: "Manager 1",
            comp_webidentifier: "comp-1",
            comp_ruleset: "world_aquatics",
            comp_status: true,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
          {
            comp_id: 2,
            comp_title: "Second Competition",
            comp_startdate: "2024-02-01",
            comp_enddate: "2024-02-07",
            comp_location: "Location 2",
            comp_manager: "Manager 2",
            comp_webidentifier: "comp-2",
            comp_ruleset: "finncup",
            comp_status: false,
            created_at: "2024-01-15T10:00:00.000Z",
            updated_at: "2024-01-15T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await CompetitionService.list();

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("SELECT * FROM competitions ORDER BY")
      );

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(1);
      expect(result[1].id).toBe(2);
    });

    test("should return empty array when no competitions exist", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await CompetitionService.list();

      expect(result).toEqual([]);
    });
  });

  describe("getById", () => {
    test("should return competition when found", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Test Competition",
            comp_startdate: "2024-01-01",
            comp_enddate: "2024-01-07",
            comp_location: "Test Location",
            comp_manager: "Test Manager",
            comp_webidentifier: "test-comp",
            comp_ruleset: "world_aquatics",
            comp_status: true,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await CompetitionService.getById(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining(
          "SELECT * FROM competitions WHERE comp_id = $1"
        ),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        name: "Test Competition",
        startDate: "2024-01-01",
        endDate: "2024-01-07",
        location: "Test Location",
        manager: "Test Manager",
        webId: "test-comp",
        ruleset: "world_aquatics",
        status: true,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return null when competition not found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await CompetitionService.getById(999);

      expect(result).toBeNull();
    });
  });

  describe("update", () => {
    test("should update competition with provided fields", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Updated Competition",
            comp_startdate: "2024-02-01",
            comp_enddate: "2024-02-07",
            comp_location: "Updated Location",
            comp_manager: "Updated Manager",
            comp_webidentifier: "updated-comp",
            comp_ruleset: "finncup",
            comp_status: false,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-02-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const updateData = {
        name: "Updated Competition",
        startDate: "2024-02-01",
        endDate: "2024-02-07",
        location: "Updated Location",
        manager: "Updated Manager",
        webId: "updated-comp",
        ruleset: "finncup",
        status: false,
      };

      const result = await CompetitionService.update(1, updateData);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringMatching(/UPDATE competitions[\s\S]*SET/i),
        expect.arrayContaining([
          "Updated Competition",
          "2024-02-01",
          "2024-02-07",
          "Updated Location",
          "Updated Manager",
          "updated-comp",
          "finncup",
          false,
          1,
        ])
      );

      expect(result.name).toBe("Updated Competition");
      expect(result.status).toBe(false);
    });

    test("should return existing competition when no fields provided", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Existing Competition",
            comp_startdate: "2024-01-01",
            comp_enddate: "2024-01-07",
            comp_location: "Original Location",
            comp_manager: "Original Manager",
            comp_webidentifier: "original-comp",
            comp_ruleset: "world_aquatics",
            comp_status: true,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      // Mock getById for when no fields are provided
      const getByIdSpy = jest.spyOn(CompetitionService, "getById");
      getByIdSpy.mockResolvedValue({
        id: 1,
        name: "Existing Competition",
      });

      const result = await CompetitionService.update(1, {});

      expect(getByIdSpy).toHaveBeenCalledWith(1);
      expect(result.id).toBe(1);

      getByIdSpy.mockRestore();
    });

    test("should handle status normalization correctly", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Test Competition",
            comp_startdate: "2024-01-01",
            comp_enddate: "2024-01-07",
            comp_location: "Test Location",
            comp_manager: "Test Manager",
            comp_webidentifier: "test-comp",
            comp_ruleset: "world_aquatics",
            comp_status: true,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      // Test with string "active"
      await CompetitionService.update(1, { status: "active" });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringMatching(/UPDATE competitions[\s\S]*SET/i),
        expect.arrayContaining([true])
      );
    });
  });

  describe("delete", () => {
    test("should delete competition and return deleted data", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Deleted Competition",
            comp_startdate: "2024-01-01",
            comp_enddate: "2024-01-07",
            comp_location: "Test Location",
            comp_manager: "Test Manager",
            comp_webidentifier: "deleted-comp",
            comp_ruleset: "world_aquatics",
            comp_status: true,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await CompetitionService.delete(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining(
          "DELETE FROM competitions WHERE comp_id = $1 RETURNING *"
        ),
        [1]
      );

      expect(result.id).toBe(1);
      expect(result.name).toBe("Deleted Competition");
    });

    test("should return null when competition to delete not found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await CompetitionService.delete(999);

      expect(result).toBeNull();
    });
  });

  describe("mapRow", () => {
    test("should handle null/undefined values gracefully", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Test Competition",
            comp_startdate: null,
            comp_enddate: null,
            comp_location: null,
            comp_manager: null,
            comp_webidentifier: null,
            comp_ruleset: null,
            comp_status: null,
            created_at: null,
            updated_at: null,
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await CompetitionService.getById(1);

      expect(result.startDate).toBeNull();
      expect(result.endDate).toBeNull();
      expect(result.location).toBeNull();
      expect(result.manager).toBeNull();
      expect(result.webId).toBeNull();
      expect(result.ruleset).toBeNull();
      expect(result.status).toBeNull();
    });
  });
});
