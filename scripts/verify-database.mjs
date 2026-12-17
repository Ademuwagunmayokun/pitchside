import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const { Client } = pg;
const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(scriptDirectory, "..", ".env.local") });

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
const result = await client.query(
  "select tablename from pg_tables where schemaname = $1 order by tablename",
  ["public"],
);
console.log(result.rows.map((row) => row.tablename).join("\n"));
await client.end();
