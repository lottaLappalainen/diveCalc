import express from "express";
import EventJudgesService from "../Services/EventJudges.js";

const router = express.Router({ mergeParams: true });

router.get("/:eventId/judges", async (req, res) => {
  try {
    const judges = await EventJudgesService.listByEvent(Number(req.params.eventId));
    res.json({ judges });
  } catch (e) {
    console.error(e); res.status(500).json({ error: "Failed to list event judges" });
  }
});

router.get("/by-judge/:judgeId", async (req, res) => {
  try {
    const assignments = await EventJudgesService.listByJudge(Number(req.params.judgeId));
    res.json({ assignments });
  } catch (e) {
    console.error(e); res.status(500).json({ error: "Failed to list judge assignments" });
  }
});

router.post("/:eventId/judges", async (req, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const { competitionId, judgeId, seatNumber = null, role = null, isHeadJudge = false } =
      req.body ?? {};
    if (!competitionId || !judgeId) {
      return res.status(400).json({ error: "competitionId and judgeId are required" });
    }
    const assignment = await EventJudgesService.assign({
      competitionId: Number(competitionId),
      eventId,
      judgeId: Number(judgeId),
      seatNumber: seatNumber === "" ? null : seatNumber,
      role,
      isHeadJudge,
    });
    res.status(201).json({ assignment });
  } catch (e) {
    if (e?.constraint === "uq_event_seat")
      return res.status(409).json({ error: "Seat number already taken for this event" });
    if (e?.constraint === "uq_event_judge")
      return res.status(409).json({ error: "Judge already assigned to this event" });
    console.error(e); res.status(500).json({ error: "Failed to assign judge" });
  }
});

router.post("/:eventId/judges/bulk", async (req, res) => {
  try {
    const eventId = Number(req.params.eventId);
    const { competitionId, judges = [] } = req.body ?? {};

    if (!competitionId) {
      return res.status(400).json({ error: "competitionId is required" });
    }
    if (!Array.isArray(judges)) {
      return res.status(400).json({ error: "judges must be an array" });
    }

    const panel = await EventJudgesService.setPanel(eventId, Number(competitionId), judges);
    res.status(201).json({ judges: panel });
  } catch (e) {
    if (e?.constraint === "uq_event_seat") {
      return res.status(409).json({ error: "Seat number already taken for this event" });
    }
    if (e?.constraint === "uq_event_judge") {
      return res.status(409).json({ error: "Judge already assigned to this event" });
    }
    console.error(e);
    res.status(500).json({ error: "Failed to set event judges panel" });
  }
});

router.put("/:eventId/judges/:assignmentId", async (req, res) => {
  try {
    const updated = await EventJudgesService.update(Number(req.params.assignmentId), req.body ?? {});
    if (!updated) return res.status(404).json({ error: "Assignment not found" });
    res.json({ assignment: updated });
  } catch (e) {
    if (e?.constraint === "uq_event_seat")
      return res.status(409).json({ error: "Seat number already taken for this event" });
    console.error(e); res.status(500).json({ error: "Failed to update event judge" });
  }
});

router.delete("/:eventId/judges/:assignmentId", async (req, res) => {
  try {
    const deleted = await EventJudgesService.remove(Number(req.params.assignmentId));
    if (!deleted) return res.status(404).json({ error: "Assignment not found" });
    res.json({ deleted });
  } catch (e) {
    console.error(e); res.status(500).json({ error: "Failed to remove event judge" });
  }
});

export default router;