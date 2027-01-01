import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

// [FIX] return DATE columns as plain "YYYY-MM-DD" text. By default pg turns them into
// a JS Date at local midnight, which becomes the previous day in JSON for India (UTC+5:30).
pg.types.setTypeParser(1082, (value) => value);

// [FIX] env variable was misspelled DATEBASE_URL, so the DB password was never read
const pool = new pg.Pool({connectionString: process.env.DATABASE_URL});
export default pool;
