import express from "express";
import EventGroupService from "../Services/EventGroup.js";

const router = express.Router();

// GET /event-groups?competitionId=123
router.get("/", async (req, res) => {
  try {
    const competitionId = Number(req.query.competitionId);
    if (!competitionId) {
      return res.status(400).json({ error: "competitionId is required" });
    }
    const groups = await EventGroupService.listByCompetition(competitionId);
    res.json({ groups });
  } catch (err) {
    console.error("Error listing event groups:", err);
    res.status(500).json({ error: "Failed to list event groups" });
  }
});

// GET /event-groups/:id
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const group = await EventGroupService.getById(id);
    if (!group) return res.status(404).json({ error: "Group not found" });
    res.json({ group });
  } catch (err) {
    console.error("Error fetching event group:", err);
    res.status(500).json({ error: "Failed to fetch event group" });
  }
});

// POST /event-groups
// Body: { competitionId, name, description?, eventIds? }
router.post("/", async (req, res) => {
  try {
    const { competitionId, name, description, eventIds } = req.body || {};
    if (!competitionId || !name) {
      return res.status(400).json({ error: "competitionId and name are required" });
    }
    const group = await EventGroupService.create({
      competitionId,
      name,
      description,
      eventIds,
    });
    res.status(201).json({ group });
  } catch (err) {
    const pgCode = err?.code;
    if (pgCode === "23514") {
      // check constraint / trigger (ensure_same_competition)
      return res.status(400).json({ error: err.message });
    }
    if (pgCode === "23503") {
      // FK constraint
      return res.status(400).json({ error: "Invalid competitionId or eventId(s)" });
    }
    console.error("Error creating event group:", err);
    res.status(500).json({ error: "Failed to create event group" });
  }
});

// PATCH /event-groups/:id
// Body: { name?, description? }
router.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const updated = await EventGroupService.update(id, req.body || {});
    if (!updated) return res.status(404).json({ error: "Group not found" });
    res.json({ group: updated });
  } catch (err) {
    console.error("Error updating event group:", err);
    res.status(500).json({ error: "Failed to update event group" });
  }
});

// DELETE /event-groups/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const ok = await EventGroupService.delete(id);
    if (!ok) return res.status(404).json({ error: "Group not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error("Error deleting event group:", err);
    res.status(500).json({ error: "Failed to delete event group" });
  }
});

// POST /event-groups/:id/events
// Body: { eventId }
router.post("/:id/events", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { eventId } = req.body || {};
    if (!eventId) return res.status(400).json({ error: "eventId is required" });

    const group = await EventGroupService.addEvent(id, Number(eventId));
    res.json({ group });
  } catch (err) {
    const pgCode = err?.code;
    if (pgCode === "23514") {
      // DB trigger ensure_same_competition
      return res.status(400).json({ error: err.message });
    }
    if (pgCode === "23503") {
      // invalid FK
      return res.status(400).json({ error: "Invalid groupId or eventId" });
    }
    console.error("Error adding event to group:", err);
    res.status(500).json({ error: "Failed to add event to group" });
  }
});

// DELETE /event-groups/:id/events/:eventId
router.delete("/:id/events/:eventId", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const eventId = Number(req.params.eventId);
    const group = await EventGroupService.removeEvent(id, eventId);
    res.json({ group });
  } catch (err) {
    console.error("Error removing event from group:", err);
    res.status(500).json({ error: "Failed to remove event from group" });
  }
});

export default router;
