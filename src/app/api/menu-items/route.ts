import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createMenuItemSchema } from "@/lib/validators";
import { sanitizeString, slugify } from "@/lib/utils";
import { auth } from "@/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");
    const featured = searchParams.get("featured");
    const showAll = searchParams.get("all") === "true";

    const where: Record<string, unknown> = {};
    if (!showAll) {
      where.available = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (featured === "true") {
      where.featured = true;
    }

    const items = await prisma.menuItem.findMany({
      where,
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
          select: { rating: true },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    const result = items.map((item) => {
      const reviewCount = item.reviews.length;
      const averageRating =
        reviewCount > 0
          ? item.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          : 0;

      return {
        id: item.id,
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: item.price,
        imageUrl: item.imageUrl,
        categoryId: item.categoryId,
        category: { id: item.category.id, name: item.category.name, slug: item.category.slug },
        categoryName: item.category.name,
        available: item.available,
        featured: item.featured,
        sortOrder: item.sortOrder,
        averageRating: Math.round(averageRating * 10) / 10,
        reviewCount,
      };
    });

    return Response.json(result);
  } catch {
    return Response.json(
      { error: "Erro ao buscar itens" },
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
    const parsed = createMenuItemSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const name = sanitizeString(data.name);
    const slug = slugify(name);

    const existing = await prisma.menuItem.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (existing) {
      return Response.json(
        { error: "Item com esse nome ja existe" },
        { status: 409 }
      );
    }

    const categoryExists = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });

    if (!categoryExists) {
      return Response.json(
        { error: "Categoria nao encontrada" },
        { status: 400 }
      );
    }

    const item = await prisma.menuItem.create({
      data: {
        name,
        slug,
        description: data.description ? sanitizeString(data.description) : null,
        price: data.price,
        imageUrl: data.imageUrl ?? null,
        categoryId: data.categoryId,
        available: data.available,
        featured: data.featured,
        sortOrder: data.sortOrder,
      },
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

    return Response.json(item, { status: 201 });
  } catch {
    return Response.json(
      { error: "Erro ao criar item" },
      { status: 500 }
    );
  }
}
