import "dotenv/config";
import pg from "pg";

const { Client } = pg;

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function resetEnums() {
  try {
    await client.connect();

    console.log("Connected to database");

    // Get all enum types
    const result = await client.query(`
      SELECT typname
      FROM pg_type
      WHERE typtype = 'e'
    `);

    const enums = result.rows;

    if (enums.length === 0) {
      console.log("No enums found");
      return;
    }

    for (const enumType of enums) {
      const enumName = enumType.typname;

      console.log(`Dropping enum: ${enumName}`);

      await client.query(`
        DROP TYPE IF EXISTS "${enumName}" CASCADE;
      `);
    }

    console.log("All enums dropped successfully");
  } catch (error) {
    console.error("Error resetting enums:", error);
  } finally {
    await client.end();
    console.log("Database connection closed");
  }
}

resetEnums();