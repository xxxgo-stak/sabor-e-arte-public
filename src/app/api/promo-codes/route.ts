import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { createPromoCodeSchema } from "@/lib/validators";
import { sanitizeString } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { error, status } = await requireAdmin();
    if (error) return Response.json({ error }, { status });

    const codes = await prisma.promoCode.findMany({
      orderBy: { createdAt: "desc" },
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
        createdAt: true,
      },
    });

    return Response.json(codes);
  } catch {
    return Response.json({ error: "Erro ao buscar cupons" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { error, status } = await requireAdmin();
    if (error) return Response.json({ error }, { status });

    const body = await request.json();
    const parsed = createPromoCodeSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const existing = await prisma.promoCode.findUnique({
      where: { code: sanitizeString(data.code) },
    });
    if (existing) {
      return Response.json({ error: "Codigo ja existe" }, { status: 409 });
    }

    const promoCode = await prisma.promoCode.create({
      data: {
        code: sanitizeString(data.code),
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrder: data.minOrder,
        maxUses: data.maxUses ?? null,
        active: data.active,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      },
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
        createdAt: true,
      },
    });

    return Response.json(promoCode, { status: 201 });
  } catch {
    return Response.json({ error: "Erro ao criar cupom" }, { status: 500 });
  }
}
