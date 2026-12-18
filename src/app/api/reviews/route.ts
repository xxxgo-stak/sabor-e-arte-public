import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createReviewSchema } from "@/lib/validators";
import { sanitizeString } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const menuItemId = searchParams.get("menuItemId");

    if (!menuItemId) {
      return Response.json(
        { error: "menuItemId e obrigatorio" },
        { status: 400 }
      );
    }

    const reviews = await prisma.review.findMany({
      where: {
        menuItemId,
        approved: true,
      },
      select: {
        id: true,
        customerName: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json(reviews);
  } catch {
    return Response.json(
      { error: "Erro ao buscar avaliacoes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const menuItem = await prisma.menuItem.findUnique({
      where: { id: data.menuItemId },
      select: { id: true },
    });

    if (!menuItem) {
      return Response.json(
        { error: "Item nao encontrado" },
        { status: 404 }
      );
    }

    const review = await prisma.review.create({
      data: {
        menuItemId: data.menuItemId,
        customerName: sanitizeString(data.customerName),
        rating: data.rating,
        comment: data.comment ? sanitizeString(data.comment) : null,
        approved: false,
      },
      select: {
        id: true,
        customerName: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
    });

    return Response.json(review, { status: 201 });
  } catch {
    return Response.json(
      { error: "Erro ao criar avaliacao" },
      { status: 500 }
    );
  }
}
