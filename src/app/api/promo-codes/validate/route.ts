import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code")?.trim().toUpperCase();
    const orderTotal = parseFloat(searchParams.get("total") || "0");

    if (!code) {
      return Response.json({ error: "Codigo nao informado" }, { status: 400 });
    }

    const promoCode = await prisma.promoCode.findUnique({
      where: { code },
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

    if (!promoCode) {
      return Response.json({ error: "Cupom nao encontrado" }, { status: 404 });
    }

    if (!promoCode.active) {
      return Response.json({ error: "Cupom inativo" }, { status: 400 });
    }

    if (promoCode.expiresAt && new Date() > promoCode.expiresAt) {
      return Response.json({ error: "Cupom expirado" }, { status: 400 });
    }

    if (promoCode.maxUses !== null && promoCode.usedCount >= promoCode.maxUses) {
      return Response.json({ error: "Cupom esgotado" }, { status: 400 });
    }

    if (orderTotal > 0 && orderTotal < promoCode.minOrder) {
      return Response.json(
        { error: `Pedido minimo para este cupom: R$ ${promoCode.minOrder.toFixed(2).replace(".", ",")}` },
        { status: 400 }
      );
    }

    return Response.json({
      id: promoCode.id,
      code: promoCode.code,
      discountType: promoCode.discountType,
      discountValue: promoCode.discountValue,
      minOrder: promoCode.minOrder,
    });
  } catch {
    return Response.json({ error: "Erro ao validar cupom" }, { status: 500 });
  }
}
