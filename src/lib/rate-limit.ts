import { prisma } from "@/lib/prisma";

const WINDOW_MS = 10 * 60 * 1000; // 10 minutos
const MAX_REQUESTS = 3;

export async function checkRateLimit(ip: string): Promise<boolean> {
  const now = new Date().toISOString();
  const windowStart = new Date(Date.now() - WINDOW_MS).toISOString();

  try {
    const existing = await prisma.$queryRaw<
      { ip: string; count: number; windowStart: string }[]
    >`SELECT ip, count, windowStart FROM "RateLimit" WHERE ip = ${ip} LIMIT 1`;

    if (existing.length === 0) {
      await prisma.$executeRaw`
        INSERT INTO "RateLimit" (ip, count, windowStart) VALUES (${ip}, 1, ${now})
      `;
      return true;
    }

    const record = existing[0];
    if (record.windowStart < windowStart) {
      await prisma.$executeRaw`
        UPDATE "RateLimit" SET count = 1, windowStart = ${now} WHERE ip = ${ip}
      `;
      return true;
    }

    if (record.count >= MAX_REQUESTS) {
      return false;
    }

    await prisma.$executeRaw`
      UPDATE "RateLimit" SET count = count + 1 WHERE ip = ${ip}
    `;
    return true;
  } catch {
    return true;
  }
}
