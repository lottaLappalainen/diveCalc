import express from "express";
import competitionsRoutes from "./competitions.js";
import divesRoutes from "./dives.js";
import eventDiversRoutes from "./eventDivers.js";
import eventGroupsRoutes from "./eventGroup.js";
import eventJudgeRoutes from "./eventJudges.js";
import eventsRoutes from "./events.js";
import healthRoutes from "./health.js";
import judgesRoutes from "./judges.js";
import participantsRoutes from "./participants.js";
import registrationAndExportRoute from "./register_and_import.route.js";
import resultsRoutes from "./results.js";
import rulesRoutes from "./rules.js";
import teamsRoutes from "./teams.js";

const router = express.Router();

// Mount routes
router.use("/health", healthRoutes);
router.use("/events", eventsRoutes);
router.use("/events", eventDiversRoutes);
router.use("/events", eventJudgeRoutes);
router.use("/events", divesRoutes);
router.use("/event-groups", eventGroupsRoutes);
router.use("/rules", rulesRoutes);
router.use("/competitions", competitionsRoutes);
router.use("/teams", teamsRoutes);
router.use("/participants", participantsRoutes);
router.use("/judges", judgesRoutes);
router.use("/results", resultsRoutes);
router.use("/", registrationAndExportRoute);

export default router;