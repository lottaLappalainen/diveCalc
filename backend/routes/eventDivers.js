import express from "express";
import EventDiversService from "../Services/EventDivers.js";
const router = express.Router();

router.get("/:eventId/divers", async (req, res) => {
  try {
    const divers = await EventDiversService.list(Number(req.params.eventId));
    res.json({ divers });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to fetch event divers" });
  }
});

router.get("/by-participant/:participantId", async (req, res) => {
  try {
    const divers = await EventDiversService.listByParticipant(Number(req.params.participantId));
    res.json({ divers });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to fetch divers by participant" });
  }
});

router.post("/:eventId/divers", async (req, res) => {
  try {
    const { participantId } = req.body || {};
    if (!participantId) return res.status(400).json({ error: "participantId required" });
    const divers = await EventDiversService.add(Number(req.params.eventId), Number(participantId), null);
    res.status(201).json({ divers });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to add diver" });
  }
});

router.delete("/:eventId/divers/:participantId", async (req, res) => {
  try {
    const divers = await EventDiversService.remove(Number(req.params.eventId), Number(req.params.participantId));
    res.json({ divers });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to remove diver" });
  }
});

router.put("/:eventId/divers/:participantId", async (req, res) => {
  try {
    const divers = await EventDiversService.update(
      Number(req.params.eventId),
      Number(req.params.participantId),
      req.body || {}
    );
    res.json({ divers });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update diver" });
  }
});

router.post("/:eventId/divers/reorder", async (req, res) => {
  try {
    const { participantIds } = req.body || {};
    if (!Array.isArray(participantIds)) {
      return res.status(400).json({ error: "participantIds array required" });
    }
    const divers = await EventDiversService.reorder(Number(req.params.eventId), participantIds.map(Number));
    res.json({ divers });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to reorder divers" });
  }
});

export default router;
