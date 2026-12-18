import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { createDeliveryZoneSchema } from "@/lib/validators";
import { sanitizeString } from "@/lib/utils";
import { auth } from "@/auth";
import { z } from "zod";

export async function GET() {
  try {
    const zones = await prisma.deliveryZone.findMany({
      where: { active: true },
      select: {
        id: true,
        name: true,
        fee: true,
      },
      orderBy: { name: "asc" },
    });

    return Response.json(zones);
  } catch {
    return Response.json(
      { error: "Erro ao buscar zonas de entrega" },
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
    const parsed = createDeliveryZoneSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos" },
        { status: 400 }
      );
    }

    const zone = await prisma.deliveryZone.create({
      data: {
        name: sanitizeString(parsed.data.name),
        fee: parsed.data.fee,
        active: parsed.data.active,
      },
      select: {
        id: true,
        name: true,
        fee: true,
        active: true,
      },
    });

    return Response.json(zone, { status: 201 });
  } catch {
    return Response.json(
      { error: "Erro ao criar zona de entrega" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Nao autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return Response.json({ error: "ID obrigatorio" }, { status: 400 });
    }

    await prisma.deliveryZone.delete({
      where: { id },
    });

    return Response.json({ success: true });
  } catch {
    return Response.json(
      { error: "Erro ao remover zona" },
      { status: 500 }
    );
  }
}
