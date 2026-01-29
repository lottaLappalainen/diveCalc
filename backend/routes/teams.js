import express from "express";
import TeamService from "../Services/Team.js";

const router = express.Router();

function requireFields(body, fields = []) {
  const missing = fields.filter((f) => {
    const v = body[f];
    return (
      v === undefined ||
      v === null ||
      (typeof v === "string" && v.trim() === "")
    );
  });
  return missing;
}

router.get("/", async (req, res) => {
  try {
    const { competitionId } = req.query;
    const teams = await TeamService.list({
      competitionId: competitionId ?? undefined,
    });
    res.json({ teams });
  } catch (err) {
    console.error("Error listing teams:", err);
    res.status(500).json({ error: "Failed to load teams" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const team = await TeamService.getById(req.params.id);
    if (!team) return res.status(404).json({ error: "Team not found" });
    res.json({ team });
  } catch (err) {
    console.error("Error reading team:", err);
    res.status(500).json({ error: "Failed to load team" });
  }
});

router.post("/", async (req, res) => {
  try {
    const missing = requireFields(req.body, [
      "teamName",
      "teamShortName",
      "country",
      "competitionId",
    ]);
    if (missing.length) {
      return res
        .status(400)
        .json({ error: "Missing required fields", details: missing });
    }

    const team = await TeamService.create({
      teamName: req.body.teamName,
      teamShortName: req.body.teamShortName,
      country: req.body.country,
      comment: req.body.comment ?? "",
      status: typeof req.body.status === "boolean" ? req.body.status : true,
      competitionId: req.body.competitionId,
    });

    res.status(201).json({ team });
  } catch (err) {
    if (err?.code === "23505") {
      return res.status(409).json({ error: "Team short name already exists" });
    }
    console.error("Error creating team:", err);
    res.status(500).json({ error: "Failed to create team" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const existing = await TeamService.getById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Team not found" });

    const team = await TeamService.update(req.params.id, req.body);
    res.json({ team });
  } catch (err) {
    if (err?.code === "23505") {
      return res.status(409).json({ error: "Team short name already exists" });
    }
    console.error("Error updating team:", err);
    res.status(500).json({ error: "Failed to update team" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const existing = await TeamService.getById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Team not found" });

    const requiredMissing = requireFields(req.body, [
      "teamName",
      "teamShortName",
      "country",
    ]);
    if (requiredMissing.length) {
      return res.status(400).json({
        error: "Missing required fields for full update",
        details: requiredMissing,
      });
    }

    const team = await TeamService.update(req.params.id, {
      teamName: req.body.teamName,
      teamShortName: req.body.teamShortName,
      country: req.body.country,
      comment: req.body.comment ?? "",
      status:
        typeof req.body.status === "boolean"
          ? req.body.status
          : existing.status,
    });

    res.json({ team });
  } catch (err) {
    if (err?.code === "23505") {
      return res.status(409).json({ error: "Team short name already exists" });
    }
    console.error("Error updating team:", err);
    res.status(500).json({ error: "Failed to update team" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await TeamService.delete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Team not found" });
    res.json({ team: deleted, deleted: true });
  } catch (err) {
    console.error("Error deleting team:", err);
    res.status(500).json({ error: "Failed to delete team" });
  }
});

export default router;
