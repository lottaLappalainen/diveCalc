import express from "express";
import DiveService from "../Services/Dive.js";

const router = express.Router();

/**
 * GET /events/:eventId/divers/:participantId/dives
 * Get all dives for a specific diver in a specific event.
 */
router.get("/:eventId/divers/:participantId/dives", async (req, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const participantId = Number(req.params.participantId);

    if (!eventId || !participantId) {
      return res
        .status(400)
        .json({ error: "eventId and participantId are required" });
    }

    const dives = await DiveService.listForDiver(eventId, participantId);
    res.json({ dives });
  } catch (err) {
    console.error("Error fetching dives:", err);
    res.status(500).json({ error: "Failed to fetch dives" });
  }
});

/**
 * PUT /events/:eventId/divers/:participantId/dives
 * Replace all dives for this diver in this event.
 *
 * Body: { dives: [ { diveNumber?, dive?, code?, height?, difficulty?, description?, groups?, directions? }, ... ] }
 */
router.put("/:eventId/divers/:participantId/dives", async (req, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const participantId = Number(req.params.participantId);
    const { dives } = req.body || {};

    if (!eventId || !participantId) {
      return res
        .status(400)
        .json({ error: "eventId and participantId are required" });
    }

    if (!Array.isArray(dives)) {
      return res.status(400).json({ error: "dives array is required" });
    }

    const saved = await DiveService.replaceForDiver(
      eventId,
      participantId,
      dives
    );
    res.status(200).json({ dives: saved });
  } catch (err) {
    console.error("Error saving dives:", err);
    res.status(500).json({ error: "Failed to save dives" });
  }
});

/**
 * DELETE /events/:eventId/divers/:participantId/dives
 * Clear all dives for this diver in this event.
 */
router.delete("/:eventId/divers/:participantId/dives", async (req, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const participantId = Number(req.params.participantId);

    if (!eventId || !participantId) {
      return res
        .status(400)
        .json({ error: "eventId and participantId are required" });
    }

    const deleted = await DiveService.deleteForDiver(eventId, participantId);
    res.json({ dives: deleted });
  } catch (err) {
    console.error("Error deleting dives:", err);
    res.status(500).json({ error: "Failed to delete dives" });
  }
});

export default router;
