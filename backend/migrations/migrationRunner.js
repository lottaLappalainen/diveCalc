import db from "../config/databaseConnect.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class MigrationRunner {
  constructor() {
    this.migrationsDir = path.join(__dirname);
    this.migrationTable = "schema_migrations";
  }

  /**
   * Create the migrations tracking table if it doesn't exist
   */
  async createMigrationTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS ${this.migrationTable} (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await db.query(query);
  }

  /**
   * Get list of already applied migrations
   */
  async getAppliedMigrations() {
    try {
      const result = await db.query(
        `SELECT filename FROM ${this.migrationTable} ORDER BY applied_at`
      );
      return result.rows.map((row) => row.filename);
    } catch (error) {
      // If table doesn't exist, return empty array
      if (error.code === "42P01") {
        return [];
      }
      throw error;
    }
  }

  /**
   * Get list of migration files that need to be run
   */
  async getPendingMigrations() {
    const migrationFiles = fs
      .readdirSync(this.migrationsDir)
      .filter((file) => file.match(/^\d{4}_.*\.sql$/))
      .sort();

    const appliedMigrations = await this.getAppliedMigrations();
    return migrationFiles.filter((file) => !appliedMigrations.includes(file));
  }

  /**
   * Run a single migration file
   */
  async runMigration(filename) {
    console.log(`Running migration: ${filename}`);

    const migrationPath = path.join(this.migrationsDir, filename);
    const sqlContent = fs.readFileSync(migrationPath, "utf8");

    try {
      // Begin transaction
      await db.query("BEGIN");
      await db.query(sqlContent); // single shot execution
      await db.query(
        `INSERT INTO ${this.migrationTable} (filename) VALUES ($1)`,
        [filename]
      );

      // Commit transaction
      await db.query("COMMIT");
      console.log(`✅ Migration ${filename} completed successfully`);
    } catch (error) {
      // Rollback on error
      await db.query("ROLLBACK");
      console.error(`❌ Migration ${filename} failed:`, error.message);
      throw error;
    }
  }

  /**
   * Run all pending migrations
   */
  async runPendingMigrations() {
    console.log("� Checking database migrations...");

    // Ensure migration table exists
    await this.createMigrationTable();

    const pendingMigrations = await this.getPendingMigrations();

    if (pendingMigrations.length === 0) {
      console.log("✅ Database is up to date - no pending migrations");
      return;
    }

    console.log(`🔧 Found ${pendingMigrations.length} pending migration(s):`);
    pendingMigrations.forEach((migration) => console.log(`  - ${migration}`));

    for (const migration of pendingMigrations) {
      await this.runMigration(migration);
    }

    console.log("🎉 All database migrations completed successfully!");
  }

  /**
   * Rollback the last migration
   */
  async rollback() {
    const appliedMigrations = await this.getAppliedMigrations();

    if (appliedMigrations.length === 0) {
      console.log("No migrations to rollback");
      return;
    }

    const lastMigration = appliedMigrations[appliedMigrations.length - 1];
    console.log(`Rolling back migration: ${lastMigration}`);

    // Check if there's a corresponding rollback file
    const rollbackFilename = lastMigration.replace(".sql", "_rollback.sql");
    const rollbackPath = path.join(this.migrationsDir, rollbackFilename);

    if (!fs.existsSync(rollbackPath)) {
      console.log(
        `⚠️  No rollback file found (${rollbackFilename}). Only removing from migration history.`
      );
      await db.query(`DELETE FROM ${this.migrationTable} WHERE filename = $1`, [
        lastMigration,
      ]);
      return;
    }

    const rollbackSql = fs.readFileSync(rollbackPath, "utf8");
    try {
      await db.query("BEGIN");
      await db.query(rollbackSql); // single shot rollback
      await db.query(`DELETE FROM ${this.migrationTable} WHERE filename = $1`, [
        lastMigration,
      ]);

      await db.query("COMMIT");
      console.log(`✅ Rollback of ${lastMigration} completed successfully`);
    } catch (error) {
      await db.query("ROLLBACK");
      console.error(`❌ Rollback of ${lastMigration} failed:`, error.message);
      throw error;
    }
  }

  /**
   * Show migration status
   */
  async status() {
    console.log("Migration Status:");
    console.log("================");

    const migrationFiles = fs
      .readdirSync(this.migrationsDir)
      .filter((file) => file.match(/^\d{4}_.*\.sql$/))
      .sort();

    const appliedMigrations = await this.getAppliedMigrations();

    if (migrationFiles.length === 0) {
      console.log("No migration files found");
      return;
    }

    migrationFiles.forEach((file) => {
      const status = appliedMigrations.includes(file)
        ? "✅ Applied"
        : "⏳ Pending";
      console.log(`${status} - ${file}`);
    });
  }
}

export default MigrationRunner;
