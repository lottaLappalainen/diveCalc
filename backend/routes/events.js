import express from "express";
import EventService from "../Services/Event.js";
const router = express.Router();

/**
 * GET /events?competitionId=:competitionId
 * - If competitionId provided, list events for that competition
 * - Otherwise, 400 Bad Request
 */
router.get("/", async (req, res) => {
  try {
    const { competitionId } = req.query;
    if (!competitionId) {
      return res
        .status(400)
        .json({ error: "competitionId query parameter is required" });
    }
    const events = await EventService.findByCompetitionId(Number(competitionId));
    res.json({ events });
  } catch (err) {
    console.error("Error fetching events:", err);
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

/**
 * GET /events/:id
 */
router.get("/:id", async (req, res) => {
  try {
    const ev = await EventService.findById(Number(req.params.id));
    if (!ev) return res.status(404).json({ error: "Event not found" });
    res.json({ event: ev });
  } catch (err) {
    console.error("Error fetching event:", err);
    res.status(500).json({ error: "Failed to fetch event" });
  }
});

/**
 * POST /events
 * Body:
 * {
 *   competitionId (required),
 *   name (required),
 *   category, eventType, rulesetId, seriesId,
 *   number, competitionType, startTime, endTime,
 *   rulesetData (JSON snapshot of rules)
 * }
 */
router.post("/", async (req, res) => {
  try {
    const {
      competitionId,
      eventName,
      category,
      eventType,
      rulesetId,
      seriesId,
      eventNumber,
      competitionType,
      startTime,
      endTime,
      rulesetData, 
    } = req.body;

    if (!competitionId || !eventName) {
      return res.status(400).json({
        error: "competitionId and event name are required",
      });
    }

    const created = await EventService.create({
      competitionId: Number(competitionId),
      eventName: String(eventName),
      category: category ?? null,
      eventType: eventType ?? null,
      rulesetId: rulesetId ?? null,
      seriesId: seriesId ?? null,
      eventNumber: eventNumber ?? null,
      competitionType: competitionType ?? null,
      startTime: startTime ?? null,
      endTime: endTime ?? null,
      rulesetData: rulesetData ?? null, 
    });

    res.status(201).json({ event: created });
  } catch (err) {
    console.error("Error creating event:", err);
    res.status(500).json({ error: "Failed to create event" });
  }
});

/**
 * PUT /events/:id
 * - Partial updates allowed
 */
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updated = await EventService.update(id, req.body || {});
    if (!updated) return res.status(404).json({ error: "Event not found" });
    res.json({ event: updated });
  } catch (err) {
    console.error("Error updating event:", err);
    res.status(500).json({ error: "Failed to update event" });
  }
});

/**
 * DELETE /events/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const deleted = await EventService.delete(id);
    if (!deleted) return res.status(404).json({ error: "Event not found" });
    res.json({ event: deleted });
  } catch (err) {
    console.error("Error deleting event:", err);
    res.status(500).json({ error: "Failed to delete event" });
  }
});

export default router;
