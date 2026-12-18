import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateMenuItemSchema } from "@/lib/validators";
import { sanitizeString, slugify } from "@/lib/utils";
import { auth } from "@/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const item = await prisma.menuItem.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        imageUrl: true,
        categoryId: true,
        available: true,
        featured: true,
        sortOrder: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
        reviews: {
          where: { approved: true },
          select: {
            id: true,
            customerName: true,
            rating: true,
            comment: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!item) {
      return Response.json(
        { error: "Item nao encontrado" },
        { status: 404 }
      );
    }

    const reviewCount = item.reviews.length;
    const averageRating =
      reviewCount > 0
        ? item.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        : 0;

    return Response.json({
      ...item,
      averageRating: Math.round(averageRating * 10) / 10,
      reviewCount,
    });
  } catch {
    return Response.json(
      { error: "Erro ao buscar item" },
      { status: 500 }
    );
  }
}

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
    const parsed = updateMenuItemSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.menuItem.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return Response.json(
        { error: "Item nao encontrado" },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const updateData: Record<string, unknown> = {};

    if (data.name !== undefined) {
      updateData.name = sanitizeString(data.name);
      updateData.slug = slugify(updateData.name as string);
    }
    if (data.description !== undefined) {
      updateData.description = data.description
        ? sanitizeString(data.description)
        : null;
    }
    if (data.price !== undefined) updateData.price = data.price;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
    if (data.available !== undefined) updateData.available = data.available;
    if (data.featured !== undefined) updateData.featured = data.featured;
    if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

    const item = await prisma.menuItem.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        price: true,
        imageUrl: true,
        categoryId: true,
        available: true,
        featured: true,
        sortOrder: true,
      },
    });

    return Response.json(item);
  } catch {
    return Response.json(
      { error: "Erro ao atualizar item" },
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

    const existing = await prisma.menuItem.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return Response.json(
        { error: "Item nao encontrado" },
        { status: 404 }
      );
    }

    await prisma.menuItem.delete({ where: { id } });

    return Response.json({ success: true });
  } catch {
    return Response.json(
      { error: "Erro ao excluir item" },
      { status: 500 }
    );
  }
}
