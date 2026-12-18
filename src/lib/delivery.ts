import { prisma } from "./prisma";

export async function calculateDeliveryFee(
  zone: string
): Promise<{ fee: number; found: boolean }> {
  const deliveryZone = await prisma.deliveryZone.findFirst({
    where: {
      name: {
        equals: zone,
      },
      active: true,
    },
    select: {
      fee: true,
    },
  });

  if (!deliveryZone) {
    return { fee: 0, found: false };
  }

  return { fee: deliveryZone.fee, found: true };
}

export async function getActiveDeliveryZones() {
  return prisma.deliveryZone.findMany({
    where: { active: true },
    select: {
      id: true,
      name: true,
      fee: true,
    },
    orderBy: { name: "asc" },
  });
}
