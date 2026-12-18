import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

const images = {
  "pizza-margherita":  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop&auto=format",
  "pizza-calabresa":   "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&h=400&fit=crop&auto=format",
  "pizza-quatro-queijos": "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=600&h=400&fit=crop&auto=format",
  "pizza-frango-catupiry": "https://images.unsplash.com/photo-1604382354204-2d13b4568d73?w=600&h=400&fit=crop&auto=format",
  "x-burger":  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop&auto=format",
  "x-bacon":   "https://images.unsplash.com/photo-1553979459-d12657c0a5b0?w=600&h=400&fit=crop&auto=format",
  "x-tudo":    "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&h=400&fit=crop&auto=format",
  "coca-cola-350ml": "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600&h=400&fit=crop&auto=format",
  "coca-cola-2l":    "https://images.unsplash.com/photo-1629196914375-9734f6bdd685?w=600&h=400&fit=crop&auto=format",
  "suco-laranja":    "https://images.unsplash.com/photo-1621506289-5a02e4d24d7d?w=600&h=400&fit=crop&auto=format",
  "agua-mineral":    "https://images.unsplash.com/photo-1548839140-0aefd72cfd41?w=600&h=400&fit=crop&auto=format",
  "petit-gateau":    "https://images.unsplash.com/photo-1606313564200-e75d5e415e92?w=600&h=400&fit=crop&auto=format",
  "pudim-de-leite":  "https://images.unsplash.com/photo-1551024709-8f23befc8f86?w=600&h=400&fit=crop&auto=format",
};

for (const [slug, url] of Object.entries(images)) {
  const result = await client.execute({
    sql: `UPDATE "MenuItem" SET "imageUrl" = ? WHERE slug = ?`,
    args: [url, slug],
  });
  console.log(`${slug}: ${result.rowsAffected} row updated`);
}

console.log("\nDone.");
await client.close();
