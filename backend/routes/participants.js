import express from "express";
import ParticipantService from "../Services/Participant.js";

const router = express.Router();

// GET /participants?q=...&team=...&limit=...&offset=...
router.get("/", async (req, res) => {
  try {
    const { q, team, competitionId, limit, offset } = req.query;
    const data = await ParticipantService.list({
      q: q || undefined,
      team: team !== undefined ? Number(team) : undefined,
      competitionId: competitionId !== undefined ? Number(competitionId) : undefined,
      limit: limit ? Number(limit) : 100,
      offset: offset ? Number(offset) : 0,
    });
    res.json({ participants: data });
  } catch (err) {
    console.error("Error listing participants:", err);
    res.status(500).json({ error: "Failed to list participants" });
  }
});

// GET /participants/:id
router.get("/:id", async (req, res) => {
  try {
    const p = await ParticipantService.getById(req.params.id);
    if (!p) return res.status(404).json({ error: "Participant not found" });
    res.json({ participant: p });
  } catch (err) {
    console.error("Error fetching participant:", err);
    res.status(500).json({ error: "Failed to fetch participant" });
  }
});

// POST /participants  (accepts dateOfBirth OR birthYear+birthMonth)
router.post("/", async (req, res) => {
  try {
    const { firstName, lastName, competitionId } = req.body || {};
    if (!firstName || !lastName) {
      return res.status(400).json({ error: "firstName and lastName are required" });
    }
    if (!competitionId) {
      return res.status(400).json({ error: "competitionId is required" });
    }

    const participant = await ParticipantService.create(req.body);
    res.status(201).json({ participant });
  } catch (err) {
    console.error("Error creating participant:", err);
    res.status(500).json({ error: "Failed to create participant" });
  }
});

// PUT /participants/:id  (partial/full)
router.put("/:id", async (req, res) => {
  try {
    const existing = await ParticipantService.getById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Participant not found" });

    const updated = await ParticipantService.update(req.params.id, req.body || {});
    res.json({ participant: updated });
  } catch (err) {
    console.error("Error updating participant:", err);
    res.status(500).json({ error: "Failed to update participant" });
  }
});

// DELETE /participants/:id
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await ParticipantService.delete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Participant not found" });
    res.json({ participant: deleted });
  } catch (err) {
    console.error("Error deleting participant:", err);
    res.status(500).json({ error: "Failed to delete participant" });
  }
});

// POST /participants/import
// Body: { participants: [ { firstName, lastName, ... }, ... ] }
router.post("/import", async (req, res) => {
  try {
    const {competitionId, participants } = req.body || {};
    if (!competitionId) {
      return res.status(400).json({ error: "competitionId is required" });
    }
    if (!Array.isArray(participants) || participants.length === 0) {
      return res.status(400).json({ error: "participants array is required" });
    }
    const withComp = participants.map((p) => ({ ...p, competitionId }));
    const created = await ParticipantService.bulkCreate(withComp);
    res.status(201).json({ participants: created });
  } catch (err) {
    console.error("Error importing participants:", err);
    res.status(500).json({ error: "Failed to import participants" });
  }
});

export default router;
