import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Nao autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const days = Math.min(365, Math.max(1, Number(searchParams.get("days") || "30")));

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const periodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    // Orders today and revenue today
    const todayOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: todayStart },
        status: { not: "cancelado" },
      },
      select: { total: true },
    });

    const ordersToday = todayOrders.length;
    const revenueToday = todayOrders.reduce((sum, o) => sum + o.total, 0);
    const averageTicket = ordersToday > 0 ? revenueToday / ordersToday : 0;

    // Pending orders
    const pendingOrders = await prisma.order.count({
      where: { status: { in: ["recebido", "preparando"] } },
    });

    // Orders per day (last 30 days)
    const recentOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: periodStart },
        status: { not: "cancelado" },
      },
      select: { createdAt: true, total: true },
    });

    const ordersPerDayMap = new Map<string, { count: number; revenue: number }>();
    for (const order of recentOrders) {
      const day = order.createdAt.toISOString().split("T")[0];
      const entry = ordersPerDayMap.get(day) || { count: 0, revenue: 0 };
      entry.count += 1;
      entry.revenue += order.total;
      ordersPerDayMap.set(day, entry);
    }

    const ordersPerDay = Array.from(ordersPerDayMap.entries())
      .map(([date, data]) => ({
        date,
        count: data.count,
        revenue: Math.round(data.revenue * 100) / 100,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Top items (last 30 days)
    const topItemsRaw = await prisma.orderItem.groupBy({
      by: ["menuItemId", "name"],
      where: {
        order: {
          createdAt: { gte: periodStart },
          status: { not: "cancelado" },
        },
      },
      _sum: { quantity: true },
      _count: true,
      orderBy: { _sum: { quantity: "desc" } },
      take: 10,
    });

    const topItems = topItemsRaw.map((item) => ({
      name: item.name,
      count: item._sum.quantity || 0,
    }));

    // Orders by day of week
    const dayOfWeekMap = new Map<number, number>();
    for (let i = 0; i < 7; i++) {
      dayOfWeekMap.set(i, 0);
    }
    for (const order of recentOrders) {
      const day = order.createdAt.getDay();
      dayOfWeekMap.set(day, (dayOfWeekMap.get(day) || 0) + 1);
    }

    const dayNames = [
      "Domingo",
      "Segunda",
      "Terca",
      "Quarta",
      "Quinta",
      "Sexta",
      "Sabado",
    ];
    const ordersByDayOfWeek = dayNames.map((name, i) => ({
      day: name,
      count: dayOfWeekMap.get(i) || 0,
    }));

    // Orders by category (last 30 days)
    const categoryOrders = await prisma.orderItem.findMany({
      where: {
        order: {
          createdAt: { gte: periodStart },
          status: { not: "cancelado" },
        },
      },
      select: {
        quantity: true,
        price: true,
        menuItem: {
          select: {
            category: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    const categoryMap = new Map<
      string,
      { name: string; quantity: number; revenue: number }
    >();
    for (const item of categoryOrders) {
      const catId = item.menuItem.category.id;
      const catName = item.menuItem.category.name;
      const entry = categoryMap.get(catId) || {
        name: catName,
        quantity: 0,
        revenue: 0,
      };
      entry.quantity += item.quantity;
      entry.revenue += item.price * item.quantity;
      categoryMap.set(catId, entry);
    }

    const ordersByCategory = Array.from(categoryMap.entries())
      .map(([, data]) => ({
        category: data.name,
        count: data.quantity,
      }))
      .sort((a, b) => b.count - a.count);

    return Response.json({
      ordersToday,
      revenueToday: Math.round(revenueToday * 100) / 100,
      averageTicket: Math.round(averageTicket * 100) / 100,
      pendingOrders,
      ordersPerDay,
      topItems,
      ordersByDayOfWeek,
      ordersByCategory,
    });
  } catch {
    return Response.json(
      { error: "Erro ao buscar analytics" },
      { status: 500 }
    );
  }
}
