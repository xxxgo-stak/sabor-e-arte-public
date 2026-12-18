import { createClient } from "@libsql/client";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

const createId = () => randomUUID().replace(/-/g, "").slice(0, 24);

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run(sql, args = []) {
  return client.execute({ sql, args });
}

console.log("Seeding Turso database...");

// Admin user
const passwordHash = await bcrypt.hash("admin123", 12);
const userId = createId();
await run(
  `INSERT OR IGNORE INTO "User" (id, email, "passwordHash", name, role, "createdAt", "updatedAt")
   VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
  [userId, "admin@restaurante.com", passwordHash, "Administrador", "admin"]
);
console.log("User created");

// Settings
const businessHours = JSON.stringify({
  seg: { open: "11:00", close: "23:00", closed: false },
  ter: { open: "11:00", close: "23:00", closed: false },
  qua: { open: "11:00", close: "23:00", closed: false },
  qui: { open: "11:00", close: "23:00", closed: false },
  sex: { open: "11:00", close: "00:00", closed: false },
  sab: { open: "11:00", close: "00:00", closed: false },
  dom: { open: "12:00", close: "22:00", closed: false },
});
await run(
  `INSERT OR IGNORE INTO "Settings" (id, "restaurantName", "whatsappNumber", address, "businessHours", "minimumOrder", "deliveryEnabled", "pickupEnabled")
   VALUES ('singleton', ?, ?, ?, ?, ?, 1, 1)`,
  ["Sabor & Arte", "5511999999999", "Rua das Flores, 123 - Centro", businessHours, 20]
);
console.log("Settings created");

// Categories
const cats = [
  { name: "Pizzas", slug: "pizzas", description: "Nossas pizzas artesanais com massa fina e crocante", sortOrder: 1 },
  { name: "Lanches", slug: "lanches", description: "Hambúrgueres e sanduíches artesanais", sortOrder: 2 },
  { name: "Bebidas", slug: "bebidas", description: "Refrigerantes, sucos e cervejas", sortOrder: 3 },
  { name: "Sobremesas", slug: "sobremesas", description: "Doces e sobremesas especiais", sortOrder: 4 },
];
const catIds = {};
for (const cat of cats) {
  const id = createId();
  catIds[cat.slug] = id;
  await run(
    `INSERT OR IGNORE INTO "Category" (id, name, slug, description, "sortOrder", active, "createdAt", "updatedAt")
     VALUES (?, ?, ?, ?, ?, 1, datetime('now'), datetime('now'))`,
    [id, cat.name, cat.slug, cat.description, cat.sortOrder]
  );
}
console.log("Categories created");

// Menu items
const items = [
  // Pizzas
  { name: "Pizza Margherita", slug: "pizza-margherita", description: "Molho de tomate, mussarela, manjericão fresco e azeite de oliva", price: 39.9, cat: "pizzas", featured: 1, sortOrder: 1 },
  { name: "Pizza Calabresa", slug: "pizza-calabresa", description: "Calabresa fatiada, cebola, azeitonas e mussarela", price: 42.9, cat: "pizzas", featured: 0, sortOrder: 2 },
  { name: "Pizza Quatro Queijos", slug: "pizza-quatro-queijos", description: "Mussarela, gorgonzola, parmesão e catupiry", price: 49.9, cat: "pizzas", featured: 1, sortOrder: 3 },
  { name: "Pizza Frango com Catupiry", slug: "pizza-frango-catupiry", description: "Frango desfiado, catupiry e milho verde", price: 44.9, cat: "pizzas", featured: 0, sortOrder: 4 },
  // Lanches
  { name: "X-Burger", slug: "x-burger", description: "Pão brioche, hambúrguer 180g, queijo cheddar, alface e tomate", price: 28.9, cat: "lanches", featured: 1, sortOrder: 1 },
  { name: "X-Bacon", slug: "x-bacon", description: "Pão brioche, hambúrguer 180g, bacon crocante, queijo e barbecue", price: 32.9, cat: "lanches", featured: 0, sortOrder: 2 },
  { name: "X-Tudo", slug: "x-tudo", description: "Pão brioche, 2 hambúrgueres, bacon, ovo, queijo, presunto e salada", price: 38.9, cat: "lanches", featured: 0, sortOrder: 3 },
  // Bebidas
  { name: "Coca-Cola 350ml", slug: "coca-cola-350ml", description: "Refrigerante Coca-Cola lata 350ml", price: 6.0, cat: "bebidas", featured: 0, sortOrder: 1 },
  { name: "Coca-Cola 2L", slug: "coca-cola-2l", description: "Refrigerante Coca-Cola garrafa 2 litros", price: 12.0, cat: "bebidas", featured: 0, sortOrder: 2 },
  { name: "Suco Natural de Laranja", slug: "suco-laranja", description: "Suco natural de laranja 500ml", price: 10.0, cat: "bebidas", featured: 0, sortOrder: 3 },
  { name: "Agua Mineral 500ml", slug: "agua-mineral", description: "Agua mineral sem gas 500ml", price: 4.0, cat: "bebidas", featured: 0, sortOrder: 4 },
  // Sobremesas
  { name: "Petit Gateau", slug: "petit-gateau", description: "Bolo de chocolate com centro cremoso e sorvete de creme", price: 24.9, cat: "sobremesas", featured: 1, sortOrder: 1 },
  { name: "Pudim de Leite", slug: "pudim-de-leite", description: "Pudim caseiro com calda de caramelo", price: 14.9, cat: "sobremesas", featured: 0, sortOrder: 2 },
];

for (const item of items) {
  const id = createId();
  await run(
    `INSERT OR IGNORE INTO "MenuItem" (id, name, slug, description, price, "categoryId", available, featured, "sortOrder", "createdAt", "updatedAt")
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, datetime('now'), datetime('now'))`,
    [id, item.name, item.slug, item.description, item.price, catIds[item.cat], item.featured, item.sortOrder]
  );
}
console.log("Menu items created");

// Delivery zones
const zones = [
  { name: "Centro", fee: 5.0 },
  { name: "Zona Norte", fee: 8.0 },
  { name: "Zona Sul", fee: 8.0 },
  { name: "Zona Leste", fee: 10.0 },
  { name: "Zona Oeste", fee: 10.0 },
];
for (const zone of zones) {
  const id = createId();
  await run(
    `INSERT OR IGNORE INTO "DeliveryZone" (id, name, fee, active) VALUES (?, ?, ?, 1)`,
    [id, zone.name, zone.fee]
  );
}
console.log("Delivery zones created");

console.log("\nSeed completed successfully!");
await client.close();
