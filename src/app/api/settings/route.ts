import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateSettingsSchema } from "@/lib/validators";
import { sanitizeString } from "@/lib/utils";
import { auth } from "@/auth";
import { parseBusinessHours, isRestaurantOpen } from "@/lib/business-hours";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const isAdmin = !!session;

    const settings = await prisma.settings.findUnique({
      where: { id: "singleton" },
      select: {
        restaurantName: true,
        whatsappNumber: true,
        address: true,
        logoUrl: true,
        businessHours: true,
        minimumOrder: true,
        deliveryEnabled: true,
        pickupEnabled: true,
        paused: true,
      },
    });

    if (!settings) {
      return Response.json(
        { error: "Configuracoes nao encontradas" },
        { status: 404 }
      );
    }

    const businessHoursParsed = parseBusinessHours(settings.businessHours);
    const isOpen = settings.paused ? false : isRestaurantOpen(settings.businessHours);

    // Only expose whatsappNumber to admin
    const { whatsappNumber, ...publicSettings } = settings;

    return Response.json({
      ...(isAdmin ? settings : publicSettings),
      businessHours: businessHoursParsed,
      isOpen,
    });
  } catch {
    return Response.json(
      { error: "Erro ao buscar configuracoes" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return Response.json({ error: "Nao autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Dados invalidos", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updateData: Record<string, unknown> = {};

    if (data.restaurantName !== undefined)
      updateData.restaurantName = sanitizeString(data.restaurantName);
    if (data.whatsappNumber !== undefined)
      updateData.whatsappNumber = sanitizeString(data.whatsappNumber);
    if (data.address !== undefined)
      updateData.address = data.address ? sanitizeString(data.address) : null;
    if (data.logoUrl !== undefined) updateData.logoUrl = data.logoUrl;
    if (data.businessHours !== undefined)
      updateData.businessHours = data.businessHours;
    if (data.minimumOrder !== undefined)
      updateData.minimumOrder = data.minimumOrder;
    if (data.deliveryEnabled !== undefined)
      updateData.deliveryEnabled = data.deliveryEnabled;
    if (data.pickupEnabled !== undefined)
      updateData.pickupEnabled = data.pickupEnabled;
    if (data.paused !== undefined) updateData.paused = data.paused;

    const settings = await prisma.settings.upsert({
      where: { id: "singleton" },
      update: updateData,
      create: {
        id: "singleton",
        ...updateData,
      },
      select: {
        restaurantName: true,
        whatsappNumber: true,
        address: true,
        logoUrl: true,
        businessHours: true,
        minimumOrder: true,
        deliveryEnabled: true,
        pickupEnabled: true,
        paused: true,
      },
    });

    return Response.json(settings);
  } catch {
    return Response.json(
      { error: "Erro ao atualizar configuracoes" },
      { status: 500 }
    );
  }
}
