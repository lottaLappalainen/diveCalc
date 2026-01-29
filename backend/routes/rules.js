import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rulesDir = path.join(__dirname, "../rules");

// Helper: ensure rules directory exists
if (!fs.existsSync(rulesDir)) {
  fs.mkdirSync(rulesDir, { recursive: true });
}

// Helper: sanitize name -> filename 
const safeFilename = (name) => {
  const base = String(name || "")
    .trim()
    .replace(/[^a-zA-Z0-9_\- ]/g, "_")
    .replace(/\s+/g, "_");
  return base || null;
};

// Helper: read all rule filenames 
const listRuleKeys = () => {
  const files = fs.readdirSync(rulesDir).filter((f) => f.endsWith(".json"));
  return files.map((f) => path.basename(f, ".json"));
};

// Helper: read a single ruleset file and return parsed object (or null if not found)
const readRuleset = (key) => {
  try {
    const filePath = path.join(rulesDir, `${key}.json`);
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    try {
      const parsed = JSON.parse(raw);
      return parsed;
    } catch (err) {
      // If JSON is malformed, return null (and log)
      console.error(`Malformed JSON in rules file ${filePath}:`, err);
      return null;
    }
  } catch (err) {
    console.error("Failed to read ruleset:", err);
    return null;
  }
};

// Helper: write a ruleset object to disk (overwrites)
const writeRuleset = (key, obj) => {
  const filePath = path.join(rulesDir, `${key}.json`);
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), "utf8");
};

// GET /api/rules -> list of keys (filenames without .json)
router.get("/", (req, res) => {
  try {
    const keys = listRuleKeys();
    res.json({ rulesets: keys });
  } catch (err) {
    console.error("Failed to list rulesets:", err);
    res.status(500).json({ error: "Failed to list rulesets." });
  }
});

// GET /api/rules/:ruleset -> return ruleset JSON
router.get("/:ruleset", (req, res) => {
  try {
    const { ruleset } = req.params;
    const key = String(ruleset).trim();
    const rules = readRuleset(key);
    if (!rules) {
      return res.status(404).json({ error: "Ruleset not found" });
    }
    return res.json(rules);
  } catch (err) {
    console.error("Failed to fetch ruleset:", err);
    return res.status(500).json({ error: "Failed to fetch ruleset." });
  }
});

// PUT /api/rules/:ruleset -> update existing (body is entire rules JSON)
router.put("/:ruleset", express.json({ limit: "2mb" }), (req, res) => {
  try {
    const { ruleset } = req.params;
    const key = String(ruleset).trim();
    const filePath = path.join(rulesDir, `${key}.json`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "Ruleset not found" });
    }

    const updatedData = req.body || {};
    const normalized = {
      name: updatedData.name || key,
      categories: Array.isArray(updatedData.categories) ? updatedData.categories : [],
      dd_overrides:
        typeof updatedData.dd_overrides === "object" && updatedData.dd_overrides !== null
          ? updatedData.dd_overrides
          : {},
      ...updatedData,
    };

    writeRuleset(key, normalized);

    return res.json({ success: true, message: "Ruleset updated successfully.", ruleset: normalized });
  } catch (err) {
    console.error("Failed to update ruleset:", err);
    return res.status(500).json({ error: "Failed to update ruleset file." });
  }
});

// POST /api/rules -> create new ruleset 
router.post("/", express.json({ limit: "2mb" }), (req, res) => {
  try {
    const { name, rulesetData } = req.body || {};
    if (!name) return res.status(400).json({ error: "Ruleset name is required" });

    const safeName = safeFilename(name);
    if (!safeName) return res.status(400).json({ error: "Invalid ruleset name" });

    const filePath = path.join(rulesDir, `${safeName}.json`);
    if (fs.existsSync(filePath)) {
      return res.status(400).json({ error: "Ruleset already exists" });
    }

    const dataToSave = {
      name: safeName,
      categories: Array.isArray(rulesetData?.categories) ? rulesetData.categories : [],
      dd_overrides:
        typeof rulesetData?.dd_overrides === "object" && rulesetData.dd_overrides !== null
          ? rulesetData.dd_overrides
          : {},
    };

    writeRuleset(safeName, dataToSave);

    return res.status(201).json({
      success: true,
      message: "Ruleset created successfully.",
      ruleset: dataToSave,
    });
  } catch (err) {
    console.error("Failed to create ruleset:", err);
    return res.status(500).json({ error: "Failed to create ruleset file." });
  }
});

// DELETE /api/rules/:ruleset
router.delete("/:ruleset", (req, res) => {
  try {
    const { ruleset } = req.params;
    const key = String(ruleset).trim();

    const builtins = ["finncup", "world_aquatics"];
    if (builtins.includes(key.toLowerCase())) {
      return res.status(403).json({ error: "Cannot delete built-in ruleset." });
    }

    const filePath = path.join(rulesDir, `${key}.json`);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "Ruleset not found" });
    }

    fs.unlinkSync(filePath);

    return res.json({ success: true, message: "Ruleset deleted successfully." });
  } catch (err) {
    console.error("Failed to delete ruleset:", err);
    return res.status(500).json({ error: "Failed to delete ruleset file." });
  }
});

export default router;
