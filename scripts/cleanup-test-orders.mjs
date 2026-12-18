import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// Remove pedidos de teste criados durante a auditoria
const r = await client.execute(`
  DELETE FROM "Order" WHERE customerName IN (
    '<script>alert(1)</script>',
    'Robert"); DROP TABLE Order;--',
    'Teste 1','Teste 2','Teste 3','Teste 4','Teste 5'
  )
`);
console.log(`Removed ${r.rowsAffected} test orders.`);

// Limpa rate limit table dos testes
await client.execute(`DELETE FROM "RateLimit"`);
console.log("Rate limit table cleared.");

await client.close();
