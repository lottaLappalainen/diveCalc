import dotenv from "dotenv";
import express from "express";
import { createServer } from "http";
import path from "path";
import { Server } from "socket.io";
import {
  corsMiddleware,
  errorHandler,
  notFoundHandler,
} from "./middleware/aggExportMiddlewares.js";
import MigrationRunner from "./migrations/migrationRunner.js";
import apiRoutes from "./routes/allRouterMount.js";
import externalLiveResultRoute from "./routes/externalLiveResult.route.js";
import { judgePortalRouter } from "./routes/judgePortal.route.js";
import registrationAndExportRoute from "./routes/register_and_import.route.js";
import tempScoreControlRoute from "./routes/tempScoreControl.route.js";
import { initializeSocketIO } from "./Services/socketService.js";

const __dirname = path.resolve();
dotenv.config({ path: path.join(__dirname, "../.env") });

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("views"));

//CORS
app.use(corsMiddleware);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.url} (Host: ${req.get("Host")})`);
  next();
});

// Direct competition routes (for testing)
app.get("/competitions", (req, res) => {
  console.log("🎯 Direct /competitions GET hit");
  res.json({ success: true, message: "Direct route works", data: [] });
});

app.post("/competitions", async (req, res) => {
  console.log("🎯 Direct /competitions POST hit");
  console.log("📝 Form data received:", req.body);

  try {
    // Simple database insertion
    const db = (await import("./config/databaseConnect.js")).default;
    const { name, startDate, endDate, place, manager, webId, rules } = req.body;

    const result = await db.query(
      `INSERT INTO competitions (comp_title, comp_startdate, comp_enddate, comp_location, comp_manager, comp_webidentifier, comp_ruleset, comp_status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        name || "New Competition",
        startDate || new Date().toISOString().split("T")[0],
        endDate || new Date().toISOString().split("T")[0],
        place || "",
        manager || "",
        webId || "",
        rules || "world_aquatics",
        true,
      ]
    );

    console.log("✅ Competition saved to database:", result.rows[0]);
    res.json({
      success: true,
      message: "Competition saved!",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("❌ Database error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to save competition" });
  }
});

// Landing page route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "landing.html"));
});

// View Routes
app.use("/judge-portal", judgePortalRouter);
app.use("/live-result", externalLiveResultRoute);
app.use("/control", tempScoreControlRoute);

app.use("/register-and-import-portal", registrationAndExportRoute);

// API Routes
console.log("🔗 Mounting API routes at /api");
app.use("/api", apiRoutes);
console.log("✅ API routes mounted successfully");

// 404 handler must come AFTER all route declarations
app.use(notFoundHandler);

// Error handler as the final middleware
app.use(errorHandler);

// Run migrations and start server
async function startServer() {
  try {
    console.log("🚀 Starting DiveEventPro Server...");

    // Run database migrations automatically

    const migrationRunner = new MigrationRunner();
    await migrationRunner.runPendingMigrations();

    // WebSocket connection handling
    initializeSocketIO(io);

    // Start the server after migrations complete
    httpServer.listen(PORT, () => {
      console.log(`✅ DiveEventPro server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`Server URL: http://localhost:${PORT}`);
      console.log(`Live results URL: http://localhost:${PORT}/live-result`);
      console.log(`Judge Portal URL: http://localhost:${PORT}/judge-portal`);
      console.log(
        `Temporary control Portal URL: http://localhost:${PORT}/control`
      );
      console.log(`API Health: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
}

// Start the server
startServer();

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully");
  process.exit(0);
});

export default app;
