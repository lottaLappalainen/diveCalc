import express from "express";
import CompetitionService from "../Services/Competition.js";

const router = express.Router();

// GET /api/competitions
router.get("/", async (_req, res) => {
  try {
    const competitions = await CompetitionService.list();
    res.json({ success: true, data: competitions });
  } catch (error) {
    console.error("Error fetching competitions:", error);
    res.status(500).json({
      error: "Failed to fetch competitions",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// POST /api/competitions
router.post("/", async (req, res) => {
  try {
    const {
      name,
      startDate,
      endDate,
      location,
      place,
      ruleset,
      status,
      manager,
      webId,
    } = req.body || {};

    if (!name || !startDate || !endDate) {
      return res.status(400).json({
        error: "Missing required fields: name, startDate, and endDate are required",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD" });
    }
    if (start > end) {
      return res.status(400).json({
        error: "Start date must be before or on the same date as end date",
      });
    }

    const isActive =
      status === "active" ? true : status === "inactive" ? false : false;

    const created = await CompetitionService.create({
      name: name.trim(),
      startDate,
      endDate,
      location: location || place || "",
      manager: manager || "",
      webId: webId || "",
      ruleset: ruleset || "", 
      status: isActive,
    });

    res.status(201).json({
      success: true,
      message: "Competition created successfully",
      data: created,
    });
  } catch (error) {
    console.error("Error creating competition:", error);
    res.status(500).json({
      error: "Failed to create competition",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// GET /api/competitions/:id
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid competition ID" });

    const competition = await CompetitionService.getById(id);
    if (!competition)
      return res.status(404).json({ error: "Competition not found" });

    res.json({ success: true, data: competition });
  } catch (error) {
    console.error("Error fetching competition:", error);
    res.status(500).json({
      error: "Failed to fetch competition",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// PUT /api/competitions/:id
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid competition ID" });

    const existing = await CompetitionService.getById(id);
    if (!existing)
      return res.status(404).json({ error: "Competition not found" });

    const { startDate, endDate } = req.body || {};

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD" });
      }
      if (start > end) {
        return res.status(400).json({
          error: "Start date must be before or on the same date as end date",
        });
      }
    }

    const updated = await CompetitionService.update(id, req.body || {});
    res.json({
      success: true,
      message: "Competition updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Error updating competition:", error);
    res.status(500).json({
      error: "Failed to update competition",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// DELETE /api/competitions/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid competition ID" });

    const deleted = await CompetitionService.delete(id);
    if (!deleted)
      return res.status(404).json({ error: "Competition not found" });

    res.json({
      success: true,
      message: "Competition deleted successfully",
      data: deleted,
    });
  } catch (error) {
    console.error("Error deleting competition:", error);
    res.status(500).json({
      error: "Failed to delete competition",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

export default router;
