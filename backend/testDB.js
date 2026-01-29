const db = require("./config/databaseConnect");

async function checkTables() {
  try {
    console.log("🔍 Checking database tables...\n");

    const result = await db.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log("✅ Tables created successfully:");
    result.rows.forEach((row) => {
      console.log(`  📋 ${row.table_name}`);
    });

    console.log(`\n📊 Total tables: ${result.rows.length}`);

    // Also test a simple query to confirm database connection
    const testQuery = await db.query("SELECT NOW() as current_time");
    console.log(`\n⏰ Database time: ${testQuery.rows[0].current_time}`);
    console.log("🎉 Database connection successful!");
  } catch (err) {
    console.log("❌ Error connecting to database:", err.message);
    console.log(
      "💡 Make sure PostgreSQL is running and credentials in .env are correct"
    );
  }

  process.exit(0);
}

checkTables();
