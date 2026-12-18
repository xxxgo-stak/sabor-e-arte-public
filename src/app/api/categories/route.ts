import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createCategorySchema } from "@/lib/validators";
import { sanitizeString, slugify } from "@/lib/utils";
import { auth } from "@/auth";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { active: true },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        sortOrder: true,
      },
      orderBy: { sortOrder: "asc" },
    });

    return Response.json(categories);
  } catch {
    return Response.json(
      { error: "Erro ao buscar categorias" },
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
    const parsed = createCategorySchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const name = sanitizeString(data.name);
    const slug = slugify(name);

    const existing = await prisma.category.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (existing) {
      return Response.json(
        { error: "Categoria com esse nome ja existe" },
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description: data.description ? sanitizeString(data.description) : null,
        imageUrl: data.imageUrl ?? null,
        sortOrder: data.sortOrder,
        active: data.active,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        sortOrder: true,
      },
    });

    return Response.json(category, { status: 201 });
  } catch {
    return Response.json(
      { error: "Erro ao criar categoria" },
      { status: 500 }
    );
  }
}
