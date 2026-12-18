import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const tables = ["User", "Category", "MenuItem", "Settings", "DeliveryZone"];
for (const t of tables) {
  const r = await client.execute(`SELECT COUNT(*) as cnt FROM "${t}"`);
  console.log(`${t}: ${r.rows[0].cnt} rows`);
}
await client.close();
