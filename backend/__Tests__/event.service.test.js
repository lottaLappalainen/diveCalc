import { jest, describe, test, expect, beforeEach } from "@jest/globals";

// Mock the database connection before importing the service
const mockDb = {
  query: jest.fn(),
};

jest.unstable_mockModule("../config/databaseConnect.js", () => ({
  default: mockDb,
}));

// Now import the service after mocking
const { default: EventService } = await import("../Services/Event.js");

describe("EventService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("create", () => {
    test("should create a new event successfully", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: "Springboard",
            event_type: "Individual",
            event_ruleset_id: "world_aquatics",
            event_series_id: "A",
            event_name: "Men's 3m Springboard",
            event_number: 101,
            event_competition_type: "Preliminary",
            event_starttime: "2024-01-15T10:00:00.000Z",
            event_endtime: "2024-01-15T12:00:00.000Z",
            event_ruleset_json: { judges: 7, dives: 6 },
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const eventData = {
        competitionId: 10,
        category: "Springboard",
        eventType: "Individual",
        rulesetId: "world_aquatics",
        seriesId: "A",
        eventName: "Men's 3m Springboard",
        eventNumber: 101,
        competitionType: "Preliminary",
        startTime: "2024-01-15T10:00:00.000Z",
        endTime: "2024-01-15T12:00:00.000Z",
        rulesetData: { judges: 7, dives: 6 },
      };

      const result = await EventService.create(eventData);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO events"),
        expect.arrayContaining([10, "Springboard", "Individual"])
      );

      expect(result).toEqual({
        id: 1,
        competitionId: 10,
        category: "Springboard",
        eventType: "Individual",
        rulesetId: "world_aquatics",
        seriesId: "A",
        eventName: "Men's 3m Springboard",
        eventNumber: 101,
        competitionType: "Preliminary",
        startTime: "2024-01-15T10:00:00.000Z",
        endTime: "2024-01-15T12:00:00.000Z",
        rulesetData: { judges: 7, dives: 6 },
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should create event with null optional fields", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 2,
            competition_id: 10,
            event_category: null,
            event_type: null,
            event_ruleset_id: null,
            event_series_id: null,
            event_name: "Simple Event",
            event_number: null,
            event_competition_type: null,
            event_starttime: null,
            event_endtime: null,
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await EventService.create({
        competitionId: 10,
        eventName: "Simple Event",
      });

      expect(result.eventName).toBe("Simple Event");
      expect(result.category).toBeNull();
      expect(result.eventNumber).toBeNull();
    });

    test("should handle eventNumber as string and convert to integer", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 3,
            competition_id: 10,
            event_category: null,
            event_type: null,
            event_ruleset_id: null,
            event_series_id: null,
            event_name: "Test Event",
            event_number: 42,
            event_competition_type: null,
            event_starttime: null,
            event_endtime: null,
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await EventService.create({
        competitionId: 10,
        eventName: "Test Event",
        eventNumber: "42",
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([42])
      );
    });

    test("should handle invalid eventNumber string as null", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 4,
            competition_id: 10,
            event_category: null,
            event_type: null,
            event_ruleset_id: null,
            event_series_id: null,
            event_name: "Test Event",
            event_number: null,
            event_competition_type: null,
            event_starttime: null,
            event_endtime: null,
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await EventService.create({
        competitionId: 10,
        eventName: "Test Event",
        eventNumber: "not-a-number",
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining([null])
      );
    });

    test("should stringify rulesetData JSON", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 5,
            competition_id: 10,
            event_category: null,
            event_type: null,
            event_ruleset_id: null,
            event_series_id: null,
            event_name: "Test Event",
            event_number: null,
            event_competition_type: null,
            event_starttime: null,
            event_endtime: null,
            event_ruleset_json: { test: "data" },
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await EventService.create({
        competitionId: 10,
        eventName: "Test Event",
        rulesetData: { test: "data" },
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.any(String),
        expect.arrayContaining(['{"test":"data"}'])
      );
    });
  });

  describe("findByCompetitionId", () => {
    test("should return all events for a competition", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: "Springboard",
            event_type: "Individual",
            event_ruleset_id: "world_aquatics",
            event_series_id: "A",
            event_name: "Men's 3m Springboard",
            event_number: 101,
            event_competition_type: "Preliminary",
            event_starttime: "2024-01-15T10:00:00.000Z",
            event_endtime: "2024-01-15T12:00:00.000Z",
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
          {
            event_id: 2,
            competition_id: 10,
            event_category: "Platform",
            event_type: "Individual",
            event_ruleset_id: "world_aquatics",
            event_series_id: "B",
            event_name: "Women's 10m Platform",
            event_number: 102,
            event_competition_type: "Final",
            event_starttime: "2024-01-15T14:00:00.000Z",
            event_endtime: "2024-01-15T16:00:00.000Z",
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await EventService.findByCompetitionId(10);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE competition_id = $1"),
        [10]
      );

      expect(result).toHaveLength(2);
      expect(result[0].eventName).toBe("Men's 3m Springboard");
      expect(result[1].eventName).toBe("Women's 10m Platform");
    });

    test("should return empty array when no events found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await EventService.findByCompetitionId(999);

      expect(result).toEqual([]);
    });

    test("should order by starttime and event_id", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      await EventService.findByCompetitionId(10);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining(
          "ORDER BY event_starttime NULLS LAST, event_id"
        ),
        [10]
      );
    });
  });

  describe("findById", () => {
    test("should return event by id", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: "Springboard",
            event_type: "Individual",
            event_ruleset_id: "world_aquatics",
            event_series_id: "A",
            event_name: "Men's 3m Springboard",
            event_number: 101,
            event_competition_type: "Preliminary",
            event_starttime: "2024-01-15T10:00:00.000Z",
            event_endtime: "2024-01-15T12:00:00.000Z",
            event_ruleset_json: { judges: 7 },
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await EventService.findById(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE event_id = $1"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        competitionId: 10,
        category: "Springboard",
        eventType: "Individual",
        rulesetId: "world_aquatics",
        seriesId: "A",
        eventName: "Men's 3m Springboard",
        eventNumber: 101,
        competitionType: "Preliminary",
        startTime: "2024-01-15T10:00:00.000Z",
        endTime: "2024-01-15T12:00:00.000Z",
        rulesetData: { judges: 7 },
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return undefined when event not found", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await EventService.findById(999);

      expect(result).toBeUndefined();
    });
  });

  describe("update", () => {
    test("should update event with all fields", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: "Platform",
            event_type: "Team",
            event_ruleset_id: "finncup",
            event_series_id: "B",
            event_name: "Updated Event",
            event_number: 200,
            event_competition_type: "Final",
            event_starttime: "2024-01-16T10:00:00.000Z",
            event_endtime: "2024-01-16T12:00:00.000Z",
            event_ruleset_json: { judges: 5 },
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await EventService.update(1, {
        category: "Platform",
        eventType: "Team",
        rulesetId: "finncup",
        seriesId: "B",
        eventName: "Updated Event",
        eventNumber: 200,
        competitionType: "Final",
        startTime: "2024-01-16T10:00:00.000Z",
        endTime: "2024-01-16T12:00:00.000Z",
        rulesetData: { judges: 5 },
      });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE events"),
        expect.any(Array)
      );

      expect(result.eventName).toBe("Updated Event");
      expect(result.category).toBe("Platform");
      expect(result.eventNumber).toBe(200);
    });

    test("should handle partial update with only eventName", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: "Springboard",
            event_type: "Individual",
            event_ruleset_id: "world_aquatics",
            event_series_id: "A",
            event_name: "Partially Updated",
            event_number: 101,
            event_competition_type: "Preliminary",
            event_starttime: "2024-01-15T10:00:00.000Z",
            event_endtime: "2024-01-15T12:00:00.000Z",
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-02T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await EventService.update(1, {
        eventName: "Partially Updated",
      });

      expect(result.eventName).toBe("Partially Updated");
      expect(result.category).toBe("Springboard");
    });

    test("should convert eventNumber string to integer on update", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: null,
            event_type: null,
            event_ruleset_id: null,
            event_series_id: null,
            event_name: "Test",
            event_number: 99,
            event_competition_type: null,
            event_starttime: null,
            event_endtime: null,
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      await EventService.update(1, {
        eventNumber: "99",
      });

      expect(mockDb.query).toHaveBeenCalledWith(expect.any(String), [99, 1]);
    });

    test("should return current event when no fields to update", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: "Springboard",
            event_type: "Individual",
            event_ruleset_id: "world_aquatics",
            event_series_id: "A",
            event_name: "Current Event",
            event_number: 101,
            event_competition_type: "Preliminary",
            event_starttime: "2024-01-15T10:00:00.000Z",
            event_endtime: "2024-01-15T12:00:00.000Z",
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await EventService.update(1, {});

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE event_id = $1"),
        [1]
      );

      expect(result.eventName).toBe("Current Event");
    });

    test("should return undefined when updating non-existent event", async () => {
      // First call for empty update check (findById)
      mockDb.query.mockResolvedValueOnce({ rows: [] });

      const result = await EventService.update(999, {});

      expect(result).toBeUndefined();
    });
  });

  describe("delete", () => {
    test("should delete event and return deleted data", async () => {
      const mockResult = {
        rows: [
          {
            event_id: 1,
            competition_id: 10,
            event_category: "Springboard",
            event_type: "Individual",
            event_ruleset_id: "world_aquatics",
            event_series_id: "A",
            event_name: "Men's 3m Springboard",
            event_number: 101,
            event_competition_type: "Preliminary",
            event_starttime: "2024-01-15T10:00:00.000Z",
            event_endtime: "2024-01-15T12:00:00.000Z",
            event_ruleset_json: null,
            created_at: "2024-01-01T10:00:00.000Z",
            updated_at: "2024-01-01T10:00:00.000Z",
          },
        ],
      };

      mockDb.query.mockResolvedValue(mockResult);

      const result = await EventService.delete(1);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining("DELETE FROM events"),
        [1]
      );

      expect(result).toEqual({
        id: 1,
        competitionId: 10,
        category: "Springboard",
        eventType: "Individual",
        rulesetId: "world_aquatics",
        seriesId: "A",
        eventName: "Men's 3m Springboard",
        eventNumber: 101,
        competitionType: "Preliminary",
        startTime: "2024-01-15T10:00:00.000Z",
        endTime: "2024-01-15T12:00:00.000Z",
        rulesetData: null,
        createdAt: "2024-01-01T10:00:00.000Z",
        updatedAt: "2024-01-01T10:00:00.000Z",
      });
    });

    test("should return undefined when deleting non-existent event", async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await EventService.delete(999);

      expect(result).toBeUndefined();
    });
  });
});
