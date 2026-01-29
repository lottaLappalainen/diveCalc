import express from "express";
import JudgeService from "../Services/Judge.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const { competitionId } = _req.query;
    const comId = competitionId ? Number(competitionId) : null;
    const judges = await JudgeService.list(comId);
    res.json({ judges });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to list judges" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const judge = await JudgeService.getById(Number(req.params.id));
    if (!judge) return res.status(404).json({ error: "Judge not found" });
    res.json({ judge });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to get judge" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { firstName, lastName, team, competitionId } = req.body ?? {};
    if (!firstName || !lastName) {
      return res
        .status(400)
        .json({ error: "firstName and lastName are required" });
    }
    if (!competitionId) {
      return res.status(400).json({ error: "competitionId is required" });
    }
    const judge = await JudgeService.create({
      firstName,
      lastName,
      team,
      competitionId,
    });
    res.status(201).json({ judge });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to create judge" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const judge = await JudgeService.update(
      Number(req.params.id),
      req.body ?? {}
    );
    if (!judge) return res.status(404).json({ error: "Judge not found" });
    res.json({ judge });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update judge" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await JudgeService.delete(Number(req.params.id));
    if (!deleted) return res.status(404).json({ error: "Judge not found" });
    res.json({ deleted });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to delete judge" });
  }
});

export default router;
