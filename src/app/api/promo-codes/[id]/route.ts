import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { error, status } = await requireAdmin();
    if (error) return Response.json({ error }, { status });

    await prisma.promoCode.delete({ where: { id: params.id } });
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "Erro ao remover cupom" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { error, status } = await requireAdmin();
    if (error) return Response.json({ error }, { status });

    const body = await request.json();

    const updated = await prisma.promoCode.update({
      where: { id: params.id },
      data: { active: body.active },
      select: { id: true, code: true, active: true },
    });

    return Response.json(updated);
  } catch {
    return Response.json({ error: "Erro ao atualizar cupom" }, { status: 500 });
  }
}
