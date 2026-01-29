const db = require("./config/databaseConnect");

async function checkTables() {
  try {
    const result = await db.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log("✅ Tables created successfully:");
    result.rows.forEach((row) => {
      console.log(`  - ${row.table_name}`);
    });

    console.log(`\n📊 Total tables: ${result.rows.length}`);
  } catch (err) {
    console.log("❌ Error:", err.message);
  }
  process.exit(0);
}

checkTables();
