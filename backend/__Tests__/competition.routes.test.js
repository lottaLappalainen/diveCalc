import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";

// Mock the CompetitionService before importing
const mockCompetitionService = {
  create: jest.fn(),
  list: jest.fn(),
  getById: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

jest.unstable_mockModule("../Services/Competition.js", () => ({
  default: mockCompetitionService,
}));

// Import the router after mocking
const { default: competitionsRouter } = await import(
  "../routes/competitions.js"
);

const app = express();
app.use(express.json());
app.use("/api/competitions", competitionsRouter);

describe("Competitions Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/competitions", () => {
    test("should create a new competition successfully", async () => {
      const competitionData = {
        name: "Test Competition",
        startDate: "2024-03-05",
        endDate: "2024-03-07",
        location: "Test Location",
        manager: "Test Manager",
        webId: "test-comp",
        ruleset: "world_aquatics",
        status: true,
      };

      const createdCompetition = {
        id: 1,
        ...competitionData,
        createdAt: "2024-03-01T10:00:00Z",
        updatedAt: "2024-03-01T10:00:00Z",
      };

      mockCompetitionService.create.mockResolvedValue(createdCompetition);

      const response = await request(app)
        .post("/api/competitions")
        .send(competitionData)
        .expect(201);

      expect(response.body).toEqual({
        success: true,
        message: "Competition created successfully",
        data: createdCompetition,
      });
      // Note: status transforms true -> false because route expects "active"/"inactive"
      expect(mockCompetitionService.create).toHaveBeenCalledWith({
        ...competitionData,
        status: false, // boolean true is not "active", so becomes false
      });
    });

    test("should handle missing required fields", async () => {
      const response = await request(app)
        .post("/api/competitions")
        .send({
          // Missing required 'name' field
          startDate: "2024-03-05",
          endDate: "2024-03-07",
        })
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("name");
      expect(mockCompetitionService.create).not.toHaveBeenCalled();
    });

    test("should handle invalid date formats", async () => {
      const response = await request(app)
        .post("/api/competitions")
        .send({
          name: "Test Competition",
          startDate: "invalid-date",
          endDate: "2024-03-07",
        })
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("date");
    });

    test("should validate start date before end date", async () => {
      const response = await request(app)
        .post("/api/competitions")
        .send({
          name: "Test Competition",
          startDate: "2024-03-07",
          endDate: "2024-03-05", // End date before start date
        })
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error.toLowerCase()).toContain("start date");
    });
  });

  describe("GET /api/competitions", () => {
    test("should return all competitions successfully", async () => {
      const mockCompetitions = [
        {
          id: 1,
          name: "Competition 1",
          startDate: "2024-03-01",
          endDate: "2024-03-03",
          location: "Location 1",
          manager: "Manager 1",
          webId: "comp-1",
          ruleset: "world_aquatics",
          status: true,
        },
        {
          id: 2,
          name: "Competition 2",
          startDate: "2024-04-01",
          endDate: "2024-04-03",
          location: "Location 2",
          manager: "Manager 2",
          webId: "comp-2",
          ruleset: "finncup",
          status: false,
        },
      ];

      mockCompetitionService.list.mockResolvedValue(mockCompetitions);

      const response = await request(app).get("/api/competitions").expect(200);

      expect(response.body).toEqual({
        success: true,
        data: mockCompetitions,
      });
      expect(mockCompetitionService.list).toHaveBeenCalled();
    });

    test("should handle service errors gracefully", async () => {
      mockCompetitionService.list.mockRejectedValue(
        new Error("Database error")
      );

      const response = await request(app).get("/api/competitions").expect(500);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toBe("Failed to fetch competitions");
    });
  });

  describe("GET /api/competitions/:id", () => {
    test("should return specific competition by ID", async () => {
      const mockCompetition = {
        id: 1,
        name: "Test Competition",
        startDate: "2024-03-01",
        endDate: "2024-03-03",
        location: "Test Location",
        manager: "Test Manager",
        webId: "test-comp",
        ruleset: "world_aquatics",
        status: true,
      };

      mockCompetitionService.getById.mockResolvedValue(mockCompetition);

      const response = await request(app)
        .get("/api/competitions/1")
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: mockCompetition,
      });
      expect(mockCompetitionService.getById).toHaveBeenCalledWith(1);
    });

    test("should return 404 when competition not found", async () => {
      mockCompetitionService.getById.mockResolvedValue(null);

      const response = await request(app)
        .get("/api/competitions/999")
        .expect(404);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("not found");
    });

    test("should handle invalid ID format", async () => {
      const response = await request(app)
        .get("/api/competitions/invalid")
        .expect(400);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("Invalid competition ID");
      expect(mockCompetitionService.getById).not.toHaveBeenCalled();
    });
  });

  describe("PUT /api/competitions/:id", () => {
    test("should update competition successfully", async () => {
      const existingCompetition = { id: 1, name: "Original Competition" };
      const updateData = {
        name: "Updated Competition",
        location: "New Location",
      };
      const updatedCompetition = { ...existingCompetition, ...updateData };

      mockCompetitionService.getById.mockResolvedValue(existingCompetition);
      mockCompetitionService.update.mockResolvedValue(updatedCompetition);

      const response = await request(app)
        .put("/api/competitions/1")
        .send(updateData)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        message: "Competition updated successfully",
        data: updatedCompetition,
      });
      expect(mockCompetitionService.getById).toHaveBeenCalledWith(1);
      expect(mockCompetitionService.update).toHaveBeenCalledWith(1, updateData);
    });

    test("should return 404 when trying to update non-existent competition", async () => {
      mockCompetitionService.getById.mockResolvedValue(null);

      const response = await request(app)
        .put("/api/competitions/999")
        .send({ name: "Updated Name" })
        .expect(404);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("not found");
    });
  });

  describe("DELETE /api/competitions/:id", () => {
    test("should delete competition successfully", async () => {
      const deletedCompetition = {
        id: 1,
        name: "Deleted Competition",
        startDate: "2024-03-01",
        endDate: "2024-03-03",
        location: "Test Location",
        manager: "Test Manager",
        webId: "deleted-comp",
        ruleset: "world_aquatics",
        status: true,
      };

      mockCompetitionService.delete.mockResolvedValue(deletedCompetition);

      const response = await request(app)
        .delete("/api/competitions/1")
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        message: "Competition deleted successfully",
        data: deletedCompetition,
      });
      expect(mockCompetitionService.delete).toHaveBeenCalledWith(1);
    });

    test("should return 404 when trying to delete non-existent competition", async () => {
      mockCompetitionService.delete.mockResolvedValue(null);

      const response = await request(app)
        .delete("/api/competitions/999")
        .expect(404);

      expect(response.body).toHaveProperty("error");
      expect(response.body.error).toContain("not found");
    });
  });

  describe("Error handling", () => {
    test("should handle empty request body gracefully", async () => {
      const response = await request(app)
        .post("/api/competitions")
        .send()
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });

    test("should handle null request body gracefully", async () => {
      const response = await request(app)
        .post("/api/competitions")
        .send(null)
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });
  });
});
