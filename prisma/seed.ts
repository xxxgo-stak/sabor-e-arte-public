import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin user
  const passwordHash = await hash("admin123", 12);
  await prisma.user.upsert({
    where: { email: "admin@restaurante.com" },
    update: {},
    create: {
      email: "admin@restaurante.com",
      passwordHash,
      name: "Administrador",
      role: "admin",
    },
  });

  // Settings
  await prisma.settings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      restaurantName: "Sabor & Arte",
      whatsappNumber: "5511999999999",
      address: "Rua das Flores, 123 - Centro",
      businessHours: JSON.stringify({
        seg: { open: "11:00", close: "23:00", closed: false },
        ter: { open: "11:00", close: "23:00", closed: false },
        qua: { open: "11:00", close: "23:00", closed: false },
        qui: { open: "11:00", close: "23:00", closed: false },
        sex: { open: "11:00", close: "00:00", closed: false },
        sab: { open: "11:00", close: "00:00", closed: false },
        dom: { open: "12:00", close: "22:00", closed: false },
      }),
      minimumOrder: 20,
      deliveryEnabled: true,
      pickupEnabled: true,
    },
  });

  // Categories
  const pizzas = await prisma.category.create({
    data: {
      name: "Pizzas",
      slug: "pizzas",
      description: "Nossas pizzas artesanais com massa fina e crocante",
      sortOrder: 1,
    },
  });

  const lanches = await prisma.category.create({
    data: {
      name: "Lanches",
      slug: "lanches",
      description: "Hambúrgueres e sanduíches artesanais",
      sortOrder: 2,
    },
  });

  const bebidas = await prisma.category.create({
    data: {
      name: "Bebidas",
      slug: "bebidas",
      description: "Refrigerantes, sucos e cervejas",
      sortOrder: 3,
    },
  });

  const sobremesas = await prisma.category.create({
    data: {
      name: "Sobremesas",
      slug: "sobremesas",
      description: "Doces e sobremesas especiais",
      sortOrder: 4,
    },
  });

  // Menu Items - Pizzas
  await prisma.menuItem.createMany({
    data: [
      {
        name: "Pizza Margherita",
        slug: "pizza-margherita",
        description:
          "Molho de tomate, mussarela, manjericão fresco e azeite de oliva",
        price: 39.9,
        categoryId: pizzas.id,
        featured: true,
        sortOrder: 1,
      },
      {
        name: "Pizza Calabresa",
        slug: "pizza-calabresa",
        description: "Calabresa fatiada, cebola, azeitonas e mussarela",
        price: 42.9,
        categoryId: pizzas.id,
        sortOrder: 2,
      },
      {
        name: "Pizza Quatro Queijos",
        slug: "pizza-quatro-queijos",
        description:
          "Mussarela, gorgonzola, parmesão e catupiry",
        price: 49.9,
        categoryId: pizzas.id,
        featured: true,
        sortOrder: 3,
      },
      {
        name: "Pizza Frango com Catupiry",
        slug: "pizza-frango-catupiry",
        description: "Frango desfiado, catupiry e milho verde",
        price: 44.9,
        categoryId: pizzas.id,
        sortOrder: 4,
      },
    ],
  });

  // Menu Items - Lanches
  await prisma.menuItem.createMany({
    data: [
      {
        name: "X-Burger",
        slug: "x-burger",
        description:
          "Pão brioche, hambúrguer 180g, queijo cheddar, alface e tomate",
        price: 28.9,
        categoryId: lanches.id,
        featured: true,
        sortOrder: 1,
      },
      {
        name: "X-Bacon",
        slug: "x-bacon",
        description:
          "Pão brioche, hambúrguer 180g, bacon crocante, queijo e barbecue",
        price: 32.9,
        categoryId: lanches.id,
        sortOrder: 2,
      },
      {
        name: "X-Tudo",
        slug: "x-tudo",
        description:
          "Pão brioche, 2 hambúrgueres, bacon, ovo, queijo, presunto e salada",
        price: 38.9,
        categoryId: lanches.id,
        sortOrder: 3,
      },
    ],
  });

  // Menu Items - Bebidas
  await prisma.menuItem.createMany({
    data: [
      {
        name: "Coca-Cola 350ml",
        slug: "coca-cola-350ml",
        description: "Refrigerante Coca-Cola lata 350ml",
        price: 6.0,
        categoryId: bebidas.id,
        sortOrder: 1,
      },
      {
        name: "Coca-Cola 2L",
        slug: "coca-cola-2l",
        description: "Refrigerante Coca-Cola garrafa 2 litros",
        price: 12.0,
        categoryId: bebidas.id,
        sortOrder: 2,
      },
      {
        name: "Suco Natural de Laranja",
        slug: "suco-laranja",
        description: "Suco natural de laranja 500ml",
        price: 10.0,
        categoryId: bebidas.id,
        sortOrder: 3,
      },
      {
        name: "Agua Mineral 500ml",
        slug: "agua-mineral",
        description: "Agua mineral sem gas 500ml",
        price: 4.0,
        categoryId: bebidas.id,
        sortOrder: 4,
      },
    ],
  });

  // Menu Items - Sobremesas
  await prisma.menuItem.createMany({
    data: [
      {
        name: "Petit Gateau",
        slug: "petit-gateau",
        description: "Bolo de chocolate com centro cremoso e sorvete de creme",
        price: 24.9,
        categoryId: sobremesas.id,
        featured: true,
        sortOrder: 1,
      },
      {
        name: "Pudim de Leite",
        slug: "pudim-de-leite",
        description: "Pudim caseiro com calda de caramelo",
        price: 14.9,
        categoryId: sobremesas.id,
        sortOrder: 2,
      },
    ],
  });

  // Delivery Zones
  await prisma.deliveryZone.createMany({
    data: [
      { name: "Centro", fee: 5.0 },
      { name: "Zona Norte", fee: 8.0 },
      { name: "Zona Sul", fee: 8.0 },
      { name: "Zona Leste", fee: 10.0 },
      { name: "Zona Oeste", fee: 10.0 },
    ],
  });

  console.log("Seed completed successfully!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
