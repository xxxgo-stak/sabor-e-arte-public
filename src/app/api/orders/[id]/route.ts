import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { sanitizeString } from "@/lib/utils";
import { auth } from "@/auth";
import { z } from "zod";

const updateOrderSchema = z.object({
  customerName: z.string().min(1).max(200).optional(),
  customerPhone: z.string().min(10).max(20).optional(),
  customerAddress: z.string().min(5).max(500).optional(),
  neighborhoodOrZone: z.string().max(100).optional().nullable(),
  paymentMethod: z.enum(["dinheiro", "cartao", "pix"]).optional(),
  changeFor: z.number().positive().optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  status: z
    .enum(["recebido", "preparando", "saiu_entrega", "entregue", "cancelado"])
    .optional(),
  deliveryFee: z.number().min(0).optional(),
  whatsappSent: z.boolean().optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        customerName: true,
        customerPhone: true,
        customerAddress: true,
        neighborhoodOrZone: true,
        deliveryFee: true,
        subtotal: true,
        total: true,
        status: true,
        paymentMethod: true,
        changeFor: true,
        notes: true,
        whatsappSent: true,
        createdAt: true,
        updatedAt: true,
        items: {
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
            menuItemId: true,
          },
        },
      },
    });

    if (!order) {
      return Response.json(
        { error: "Pedido nao encontrado" },
        { status: 404 }
      );
    }

    return Response.json(order);
  } catch {
    return Response.json(
      { error: "Erro ao buscar pedido" },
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
    const parsed = updateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return Response.json(
        { error: "Pedido nao encontrado" },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const updateData: Record<string, unknown> = {};

    if (data.customerName !== undefined)
      updateData.customerName = sanitizeString(data.customerName);
    if (data.customerPhone !== undefined)
      updateData.customerPhone = sanitizeString(data.customerPhone);
    if (data.customerAddress !== undefined)
      updateData.customerAddress = sanitizeString(data.customerAddress);
    if (data.neighborhoodOrZone !== undefined)
      updateData.neighborhoodOrZone = data.neighborhoodOrZone
        ? sanitizeString(data.neighborhoodOrZone)
        : null;
    if (data.paymentMethod !== undefined)
      updateData.paymentMethod = data.paymentMethod;
    if (data.changeFor !== undefined) updateData.changeFor = data.changeFor;
    if (data.notes !== undefined)
      updateData.notes = data.notes ? sanitizeString(data.notes) : null;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.deliveryFee !== undefined)
      updateData.deliveryFee = data.deliveryFee;
    if (data.whatsappSent !== undefined)
      updateData.whatsappSent = data.whatsappSent;

    const order = await prisma.order.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        customerName: true,
        customerPhone: true,
        customerAddress: true,
        status: true,
        subtotal: true,
        deliveryFee: true,
        total: true,
        paymentMethod: true,
        whatsappSent: true,
        updatedAt: true,
        items: {
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
          },
        },
      },
    });

    return Response.json(order);
  } catch {
    return Response.json(
      { error: "Erro ao atualizar pedido" },
      { status: 500 }
    );
  }
}
