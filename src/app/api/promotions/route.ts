import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createPromotionSchema } from "@/lib/validators";
import { sanitizeString } from "@/lib/utils";
import { auth } from "@/auth";

export async function GET() {
  try {
    const now = new Date();

    const promotions = await prisma.promotion.findMany({
      where: {
        active: true,
        OR: [
          { startDate: null, endDate: null },
          { startDate: { lte: now }, endDate: null },
          { startDate: null, endDate: { gte: now } },
          { startDate: { lte: now }, endDate: { gte: now } },
        ],
      },
      select: {
        id: true,
        title: true,
        description: true,
        discountType: true,
        discountValue: true,
        comboPrice: true,
        imageUrl: true,
        startDate: true,
        endDate: true,
        items: {
          select: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                imageUrl: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const result = promotions.map((promo) => ({
      ...promo,
      items: promo.items.map((pi) => pi.menuItem),
    }));

    return Response.json(result);
  } catch {
    return Response.json(
      { error: "Erro ao buscar promocoes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Nao autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createPromotionSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const promotion = await prisma.promotion.create({
      data: {
        title: sanitizeString(data.title),
        description: data.description
          ? sanitizeString(data.description)
          : null,
        discountType: data.discountType,
        discountValue: data.discountValue,
        comboPrice: data.comboPrice ?? null,
        imageUrl: data.imageUrl ?? null,
        active: data.active,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        items: data.itemIds?.length
          ? {
              create: data.itemIds.map((menuItemId) => ({ menuItemId })),
            }
          : undefined,
      },
      select: {
        id: true,
        title: true,
        description: true,
        discountType: true,
        discountValue: true,
        comboPrice: true,
        imageUrl: true,
        active: true,
        startDate: true,
        endDate: true,
        items: {
          select: {
            menuItem: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    return Response.json(
      {
        ...promotion,
        items: promotion.items.map((pi) => pi.menuItem),
      },
      { status: 201 }
    );
  } catch {
    return Response.json(
      { error: "Erro ao criar promocao" },
      { status: 500 }
    );
  }
}
