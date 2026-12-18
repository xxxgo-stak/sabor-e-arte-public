import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { updatePromotionSchema } from "@/lib/validators";
import { sanitizeString } from "@/lib/utils";
import { auth } from "@/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Nao autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = updatePromotionSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.promotion.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return Response.json(
        { error: "Promocao nao encontrada" },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const updateData: Record<string, unknown> = {};

    if (data.title !== undefined)
      updateData.title = sanitizeString(data.title);
    if (data.description !== undefined)
      updateData.description = data.description
        ? sanitizeString(data.description)
        : null;
    if (data.discountType !== undefined)
      updateData.discountType = data.discountType;
    if (data.discountValue !== undefined)
      updateData.discountValue = data.discountValue;
    if (data.comboPrice !== undefined)
      updateData.comboPrice = data.comboPrice;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.active !== undefined) updateData.active = data.active;
    if (data.startDate !== undefined)
      updateData.startDate = data.startDate ? new Date(data.startDate) : null;
    if (data.endDate !== undefined)
      updateData.endDate = data.endDate ? new Date(data.endDate) : null;

    // If itemIds provided, replace all promotion items
    if (data.itemIds !== undefined) {
      await prisma.promotionItem.deleteMany({
        where: { promotionId: id },
      });

      if (data.itemIds.length > 0) {
        await prisma.promotionItem.createMany({
          data: data.itemIds.map((menuItemId) => ({
            promotionId: id,
            menuItemId,
          })),
        });
      }
    }

    const promotion = await prisma.promotion.update({
      where: { id },
      data: updateData,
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

    return Response.json({
      ...promotion,
      items: promotion.items.map((pi) => pi.menuItem),
    });
  } catch {
    return Response.json(
      { error: "Erro ao atualizar promocao" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Nao autorizado" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.promotion.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return Response.json(
        { error: "Promocao nao encontrada" },
        { status: 404 }
      );
    }

    await prisma.promotion.delete({ where: { id } });

    return Response.json({ success: true });
  } catch {
    return Response.json(
      { error: "Erro ao excluir promocao" },
      { status: 500 }
    );
  }
}
