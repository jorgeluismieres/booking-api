import fs from "fs";
import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const schema = fs.readFileSync("sql/schema.sql", "utf8");

(async () => {
  try {
    console.log("Running migrations...");
    await pool.query(schema);
    console.log("Migrations completed!");
    process.exit(0);
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  }
})();
