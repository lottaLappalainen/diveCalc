import { jest, describe, test, expect, beforeEach } from "@jest/globals";

// Mock the database connection
const mockDb = {
  query: jest.fn(),
};

jest.unstable_mockModule("../config/databaseConnect.js", () => ({
  default: mockDb,
}));

// Import the service after mocking
const { default: CompetitionService } = await import(
  "../Services/Competition.js"
);

describe("CompetitionService Integration Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Data transformation and mapping", () => {
    test("should correctly map database row to API format", async () => {
      const mockDbRow = {
        comp_id: 1,
        comp_title: "Test Competition",
        comp_startdate: "2024-03-01",
        comp_enddate: "2024-03-07",
        comp_location: "Test Location",
        comp_manager: "Test Manager",
        comp_webidentifier: "test-comp",
        comp_ruleset: "world_aquatics",
        comp_status: true,
        created_at: "2024-03-01T10:00:00.000Z",
        updated_at: "2024-03-01T10:00:00.000Z",
      };

      mockDb.query.mockResolvedValue({ rows: [mockDbRow] });

      const result = await CompetitionService.getById(1);

      expect(result).toEqual({
        id: 1,
        name: "Test Competition",
        startDate: "2024-03-01",
        endDate: "2024-03-07",
        location: "Test Location",
        manager: "Test Manager",
        webId: "test-comp",
        ruleset: "world_aquatics",
        status: true,
        createdAt: "2024-03-01T10:00:00.000Z",
        updatedAt: "2024-03-01T10:00:00.000Z",
      });
    });

    test("should handle missing or null database fields gracefully", async () => {
      const mockDbRow = {
        comp_id: 1,
        comp_title: "Minimal Competition",
        comp_startdate: null,
        comp_enddate: null,
        comp_location: null,
        comp_manager: null,
        comp_webidentifier: null,
        comp_ruleset: null,
        comp_status: null,
        created_at: null,
        updated_at: null,
      };

      mockDb.query.mockResolvedValue({ rows: [mockDbRow] });

      const result = await CompetitionService.getById(1);

      expect(result.id).toBe(1);
      expect(result.name).toBe("Minimal Competition");
      expect(result.startDate).toBeNull();
      expect(result.endDate).toBeNull();
      expect(result.location).toBeNull();
      expect(result.manager).toBeNull();
      expect(result.webId).toBeNull();
      expect(result.ruleset).toBeNull();
      expect(result.status).toBeNull();
    });
  });

  describe("Business logic validation", () => {
    test("should create competition with trimmed name", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Trimmed Competition",
            comp_startdate: "2024-03-01",
            comp_enddate: "2024-03-07",
            comp_location: "Test Location",
            comp_manager: "Test Manager",
            comp_webidentifier: "trimmed-comp",
            comp_ruleset: "world_aquatics",
            comp_status: true,
            created_at: "2024-03-01T10:00:00.000Z",
            updated_at: "2024-03-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await CompetitionService.create({
        name: "  Trimmed Competition  ", // Extra spaces should be trimmed
        startDate: "2024-03-01",
        endDate: "2024-03-07",
        location: "Test Location",
        manager: "Test Manager",
        webId: "trimmed-comp",
        ruleset: "world_aquatics",
        status: true,
      });

      // Verify the database call was made with trimmed name
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO competitions"),
        expect.arrayContaining(["Trimmed Competition"])
      );
    });

    test("should handle ruleset fallback correctly", async () => {
      const mockResult = {
        rows: [
          {
            comp_id: 1,
            comp_title: "Test Competition",
            comp_startdate: "2024-03-01",
            comp_enddate: "2024-03-07",
            comp_location: "Test Location",
            comp_manager: "Test Manager",
            comp_webidentifier: "test-comp",
            comp_ruleset: "world_aquatics", // Default fallback
            comp_status: false,
            created_at: "2024-03-01T10:00:00.000Z",
            updated_at: "2024-03-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await CompetitionService.create({
        name: "Test Competition",
        // No ruleset provided - should default to 'world_aquatics'
      });

      expect(result.ruleset).toBe("world_aquatics");
      expect(result.status).toBe(false); // Should also default to false
    });
  });

  describe("Edge cases and error scenarios", () => {
    test("should handle database connection errors gracefully", async () => {
      mockDb.query.mockRejectedValue(new Error("Database connection failed"));

      await expect(CompetitionService.list()).rejects.toThrow(
        "Database connection failed"
      );
    });

    test("should handle malformed database responses", async () => {
      // Mock a response without rows property
      mockDb.query.mockResolvedValue({ data: "malformed" });

      await expect(CompetitionService.list()).rejects.toThrow();
    });

    test("should handle update with empty object correctly", async () => {
      const mockExistingCompetition = {
        id: 1,
        name: "Existing Competition",
        startDate: "2024-03-01",
        endDate: "2024-03-07",
        location: "Test Location",
        manager: "Test Manager",
        webId: "existing-comp",
        ruleset: "world_aquatics",
        status: true,
      };

      // Mock getById to return existing competition
      const getByIdSpy = jest.spyOn(CompetitionService, "getById");
      getByIdSpy.mockResolvedValue(mockExistingCompetition);

      const result = await CompetitionService.update(1, {});

      expect(getByIdSpy).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockExistingCompetition);

      getByIdSpy.mockRestore();
    });

    test("should handle large competition datasets", async () => {
      // Generate 1000 mock competitions
      const mockCompetitions = Array.from({ length: 1000 }, (_, index) => ({
        comp_id: index + 1,
        comp_title: `Competition ${index + 1}`,
        comp_startdate: "2024-03-01",
        comp_enddate: "2024-03-07",
        comp_location: `Location ${index + 1}`,
        comp_manager: `Manager ${index + 1}`,
        comp_webidentifier: `comp-${index + 1}`,
        comp_ruleset: "world_aquatics",
        comp_status: index % 2 === 0, // Alternate true/false
        created_at: "2024-03-01T10:00:00.000Z",
        updated_at: "2024-03-01T10:00:00.000Z",
      }));

      mockDb.query.mockResolvedValue({ rows: mockCompetitions });

      const result = await CompetitionService.list();

      expect(result).toHaveLength(1000);
      expect(result[0].id).toBe(1);
      expect(result[999].id).toBe(1000);
      // Verify data transformation still works correctly
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("startDate");
      expect(result[0]).not.toHaveProperty("comp_title");
      expect(result[0]).not.toHaveProperty("comp_startdate");
    });
  });
});
