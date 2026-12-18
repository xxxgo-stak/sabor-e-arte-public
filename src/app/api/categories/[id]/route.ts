import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateCategorySchema } from "@/lib/validators";
import { sanitizeString, slugify } from "@/lib/utils";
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
    const parsed = updateCategorySchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const existing = await prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return Response.json(
        { error: "Categoria nao encontrada" },
        { status: 404 }
      );
    }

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
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;
    if (data.active !== undefined) updateData.active = data.active;

    const category = await prisma.category.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        sortOrder: true,
        active: true,
      },
    });

    return Response.json(category);
  } catch {
    return Response.json(
      { error: "Erro ao atualizar categoria" },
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

    const existing = await prisma.category.findUnique({
      where: { id },
      select: { id: true, _count: { select: { items: true } } },
    });

    if (!existing) {
      return Response.json(
        { error: "Categoria nao encontrada" },
        { status: 404 }
      );
    }

    if (existing._count.items > 0) {
      return Response.json(
        { error: "Categoria possui itens vinculados" },
        { status: 400 }
      );
    }

    await prisma.category.delete({ where: { id } });

    return Response.json({ success: true });
  } catch {
    return Response.json(
      { error: "Erro ao excluir categoria" },
      { status: 500 }
    );
  }
}
