import { createClient } from "@libsql/client";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
  console.error("TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are required");
  process.exit(1);
}

const client = createClient({ url, authToken });

const sql = readFileSync(
  join(__dirname, "../prisma/migrations/20260328160056_init/migration.sql"),
  "utf-8"
);

// Remove comment lines, split on semicolons, filter empty statements
const stripped = sql
  .split("\n")
  .filter((line) => !line.trimStart().startsWith("--"))
  .join("\n");

const statements = stripped
  .split(";")
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

console.log(`Applying ${statements.length} statements...`);

for (const statement of statements) {
  try {
    await client.execute(statement);
    console.log("OK:", statement.slice(0, 60).replace(/\n/g, " "));
  } catch (err) {
    if (err.message && err.message.includes("already exists")) {
      console.log("SKIP (exists):", statement.slice(0, 60).replace(/\n/g, " "));
    } else {
      console.error("ERROR:", err.message);
      console.error("Statement:", statement.slice(0, 200));
    }
  }
}

console.log("\nMigration done.");
await client.close();
