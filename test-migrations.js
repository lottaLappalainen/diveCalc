import MigrationRunner from "./backend/migrations/migrationRunner.js";
import db from "./backend/config/databaseConnect.js";

async function testMigrations() {
  try {
    console.log("🧪 Testing database connection and migrations...");

    // Test database connection
    console.log("📡 Testing database connection...");
    const result = await db.query(
      "SELECT NOW() as current_time, version() as db_version"
    );
    console.log("✅ Database connected successfully!");
    console.log("  Current time:", result.rows[0].current_time);
    console.log("  DB Version:", result.rows[0].db_version.split(" ")[0]);

    // Check existing tables
    console.log("\n📋 Checking existing tables...");
    const tablesResult = await db.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);

    if (tablesResult.rows.length > 0) {
      console.log("Existing tables:");
      tablesResult.rows.forEach((row) => console.log(`  - ${row.table_name}`));
    } else {
      console.log("No tables found in the database.");
    }

    // Check migration files
    console.log("\n📁 Checking migration files...");
    const runner = new MigrationRunner();

    console.log("📋 Checking applied migrations...");
    const applied = await runner.getAppliedMigrations();
    console.log("Applied migrations:", applied.length > 0 ? applied : "None");

    console.log("\n📋 Checking pending migrations...");
    const pending = await runner.getPendingMigrations();
    console.log("Pending migrations:", pending.length > 0 ? pending : "None");

    // Run migrations
    if (pending.length > 0) {
      console.log(`\n� Running ${pending.length} pending migrations...`);
      await runner.runPendingMigrations();
    } else {
      console.log("\n✅ No pending migrations to run");
    }

    // Check tables again after migrations
    console.log("\n📋 Checking tables after migrations...");
    const tablesAfterResult = await db.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);

    if (tablesAfterResult.rows.length > 0) {
      console.log("Tables after migrations:");
      tablesAfterResult.rows.forEach((row) =>
        console.log(`  - ${row.table_name}`)
      );
    } else {
      console.log("Still no tables found in the database.");
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error("Error details:", error);
  } finally {
    await db.pool.end();
    process.exit(0);
  }
}

testMigrations();
