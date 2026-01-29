#!/usr/bin/env node

import MigrationRunner from "./migrationRunner.js";

async function main() {
  const runner = new MigrationRunner();
  const command = process.argv[2];

  try {
    switch (command) {
      case "up":
      case "migrate":
        await runner.runPendingMigrations();
        break;

      case "down":
      case "rollback":
        await runner.rollback();
        break;

      case "status":
        await runner.status();
        break;

      default:
        console.log("Usage:");
        console.log("  node migrate.js up      - Run pending migrations");
        console.log("  node migrate.js down    - Rollback last migration");
        console.log("  node migrate.js status  - Show migration status");
        process.exit(1);
    }

    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export default main;
