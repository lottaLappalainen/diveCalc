import express from "express";
import ResultsService from "../Services/Results.js";

const router = express.Router();

// Get all results for an event
router.get("/:eventId", async (req, res) => {
  try {
    const results = await ResultsService.getResultsByEvent(req.params.eventId);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit results for an event/diver
router.post("/:eventId", async (req, res) => {
  try {
    const result = await ResultsService.submitResult(
      req.params.eventId,
      req.body
    );

    // Emit WebSocket event for real-time update
    const io = req.app.get("io");
    if (io) {
      io.to(`event-${req.params.eventId}`).emit("result-updated", {
        eventId: req.params.eventId,
        result,
      });
    }

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a diver's result
router.put("/:eventId/:diverId", async (req, res) => {
  try {
    const updated = await ResultsService.updateResult(
      req.params.eventId,
      req.params.diverId,
      req.body
    );

    // Emit WebSocket event for real-time update
    const io = req.app.get("io");
    if (io) {
      io.to(`event-${req.params.eventId}`).emit("result-updated", {
        eventId: req.params.eventId,
        result: updated,
      });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove a diver's result
router.delete("/:eventId/:diverId", async (req, res) => {
  try {
    await ResultsService.deleteResult(req.params.eventId, req.params.diverId);

    // Emit WebSocket event for real-time update
    const io = req.app.get("io");
    if (io) {
      io.to(`event-${req.params.eventId}`).emit("result-deleted", {
        eventId: req.params.eventId,
        diverId: req.params.diverId,
      });
    }

    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get leaderboard/rankings for an event
router.get("/:eventId/leaderboard", async (req, res) => {
  try {
    const leaderboard = await ResultsService.getEventLeaderboard(
      req.params.eventId
    );
    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get results for a specific participant across all events
router.get("/participant/:participantId", async (req, res) => {
  try {
    const results = await ResultsService.getParticipantResults(
      req.params.participantId
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get competition-wide results
router.get("/competition/:competitionId", async (req, res) => {
  try {
    const results = await ResultsService.getCompetitionResults(
      req.params.competitionId
    );
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get team standings for a competition
router.get("/competition/:competitionId/teams", async (req, res) => {
  try {
    const standings = await ResultsService.getTeamStandings(
      req.params.competitionId
    );
    res.json(standings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get event statistics
router.get("/:eventId/statistics", async (req, res) => {
  try {
    const stats = await ResultsService.getEventStatistics(req.params.eventId);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulk submit results
router.post("/:eventId/bulk", async (req, res) => {
  try {
    const results = await ResultsService.bulkSubmitResults(
      req.params.eventId,
      req.body.results
    );
    res.status(201).json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check if results exist for an event
router.get("/:eventId/exists", async (req, res) => {
  try {
    const exists = await ResultsService.hasResults(req.params.eventId);
    res.json({ exists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a specific participant's result for an event
router.get("/:eventId/participant/:participantId", async (req, res) => {
  try {
    const result = await ResultsService.getParticipantEventResult(
      req.params.eventId,
      req.params.participantId
    );
    if (!result) {
      return res.status(404).json({ error: "Result not found" });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clear all results for an event
router.delete("/:eventId", async (req, res) => {
  try {
    const deletedResults = await ResultsService.clearEventResults(
      req.params.eventId
    );
    res.json({
      message: "Event results cleared successfully",
      deletedCount: deletedResults.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
