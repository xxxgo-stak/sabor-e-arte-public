import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/validators";
import { sanitizeString } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth-helpers";
import { buildWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { checkRateLimit } from "@/lib/rate-limit";

const VALID_STATUSES = ["recebido", "preparando", "saiu_entrega", "entregue", "cancelado"];

export async function GET(request: NextRequest) {
  try {
    const { error, status: authStatus } = await requireAdmin();
    if (error) {
      return Response.json({ error }, { status: authStatus });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(20, Math.max(1, Number(searchParams.get("limit") || "20")));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status && VALID_STATUSES.includes(status)) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        select: {
          id: true,
          customerName: true,
          customerPhone: true,
          customerAddress: true,
          neighborhoodOrZone: true,
          deliveryFee: true,
          subtotal: true,
          total: true,
          status: true,
          paymentMethod: true,
          changeFor: true,
          notes: true,
          whatsappSent: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              name: true,
              price: true,
              quantity: true,
              menuItemId: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return Response.json(orders);
  } catch {
    return Response.json(
      { error: "Erro ao buscar pedidos" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const allowed = await checkRateLimit(ip);
    if (!allowed) {
      return Response.json(
        { error: "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente." },
        { status: 429 }
      );
    }

    const restaurantSettings = await prisma.settings.findUnique({
      where: { id: "singleton" },
      select: { paused: true },
    });
    if (restaurantSettings?.paused) {
      return Response.json(
        { error: "O restaurante esta temporariamente pausado e nao esta aceitando pedidos." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Lookup menu items for price snapshots
    const menuItemIds = data.items.map((i) => i.menuItemId);
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: menuItemIds }, available: true },
      select: { id: true, name: true, price: true },
    });

    if (menuItems.length !== menuItemIds.length) {
      return Response.json(
        { error: "Um ou mais itens nao estao disponiveis" },
        { status: 400 }
      );
    }

    const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));

    // Calculate subtotal from actual prices
    let subtotal = 0;
    const orderItems = data.items.map((item) => {
      const menuItem = menuItemMap.get(item.menuItemId)!;
      const lineTotal = menuItem.price * item.quantity;
      subtotal += lineTotal;
      return {
        menuItemId: item.menuItemId,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
      };
    });

    // Lookup delivery fee by zone
    let deliveryFee = 0;
    if (data.neighborhoodOrZone) {
      const zone = await prisma.deliveryZone.findFirst({
        where: { name: data.neighborhoodOrZone, active: true },
        select: { fee: true },
      });
      if (zone) {
        deliveryFee = zone.fee;
      }
    }

    // Apply promo code discount
    let discount = 0;
    let appliedPromoCode: { id: string; code: string } | null = null;
    if (data.promoCode) {
      const promoCode = await prisma.promoCode.findUnique({
        where: { code: data.promoCode.toUpperCase() },
        select: {
          id: true,
          code: true,
          discountType: true,
          discountValue: true,
          minOrder: true,
          maxUses: true,
          usedCount: true,
          active: true,
          expiresAt: true,
        },
      });

      const isValid =
        promoCode &&
        promoCode.active &&
        (!promoCode.expiresAt || new Date() <= promoCode.expiresAt) &&
        (promoCode.maxUses === null || promoCode.usedCount < promoCode.maxUses) &&
        subtotal >= promoCode.minOrder;

      if (isValid && promoCode) {
        if (promoCode.discountType === "percentage") {
          discount = Math.round(subtotal * (promoCode.discountValue / 100) * 100) / 100;
        } else if (promoCode.discountType === "fixed") {
          discount = Math.min(promoCode.discountValue, subtotal);
        } else if (promoCode.discountType === "free_delivery") {
          discount = deliveryFee;
        }
        appliedPromoCode = { id: promoCode.id, code: promoCode.code };
      }
    }

    const total = Math.max(0, subtotal + deliveryFee - discount);

    const order = await prisma.order.create({
      data: {
        customerName: sanitizeString(data.customerName),
        customerPhone: sanitizeString(data.customerPhone),
        customerAddress: sanitizeString(data.customerAddress),
        neighborhoodOrZone: data.neighborhoodOrZone
          ? sanitizeString(data.neighborhoodOrZone)
          : null,
        paymentMethod: data.paymentMethod,
        changeFor: data.changeFor ?? null,
        notes: data.notes ? sanitizeString(data.notes) : null,
        deliveryFee,
        subtotal,
        total,
        items: {
          create: orderItems,
        },
      },
      select: {
        id: true,
        customerName: true,
        status: true,
        subtotal: true,
        deliveryFee: true,
        total: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
          },
        },
      },
    });

    // Increment promo code usage
    if (appliedPromoCode) {
      await prisma.promoCode.update({
        where: { id: appliedPromoCode.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    // Build WhatsApp URL
    const settings = await prisma.settings.findUnique({
      where: { id: "singleton" },
      select: { whatsappNumber: true, restaurantName: true },
    });

    let whatsappUrl = null;
    if (settings?.whatsappNumber) {
      const message = buildWhatsAppMessage({
        restaurantName: settings.restaurantName,
        customerName: order.customerName,
        customerPhone: sanitizeString(data.customerPhone),
        customerAddress: sanitizeString(data.customerAddress),
        items: order.items.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          price: i.price,
        })),
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee ?? deliveryFee,
        discount,
        promoCode: appliedPromoCode?.code,
        total: order.total,
        paymentMethod: data.paymentMethod,
        changeFor: data.changeFor,
        notes: data.notes,
      });
      whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, message);
    }

    return Response.json(
      { orderId: order.id, whatsappUrl, ...order },
      { status: 201 }
    );
  } catch {
    return Response.json(
      { error: "Erro ao criar pedido" },
      { status: 500 }
    );
  }
}
