import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const base = "https://images.pexels.com/photos";
const q = "?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop";

const fixes = {
  "pizza-frango-catupiry": `${base}/2619970/pexels-photo-2619970.jpeg${q}`,
  "x-bacon":               `${base}/3219547/pexels-photo-3219547.jpeg${q}`,
  "coca-cola-2l":          `${base}/1128678/pexels-photo-1128678.jpeg${q}`,
  "suco-laranja":          `${base}/338713/pexels-photo-338713.jpeg${q}`,
  "agua-mineral":          `${base}/416528/pexels-photo-416528.jpeg${q}`,
  "petit-gateau":          `${base}/291528/pexels-photo-291528.jpeg${q}`,
  "pudim-de-leite":        `${base}/3992131/pexels-photo-3992131.jpeg${q}`,
};

for (const [slug, url] of Object.entries(fixes)) {
  const result = await client.execute({
    sql: `UPDATE "MenuItem" SET "imageUrl" = ? WHERE slug = ?`,
    args: [url, slug],
  });
  console.log(`${slug}: ${result.rowsAffected} row updated`);
}

console.log("\nDone.");
await client.close();
