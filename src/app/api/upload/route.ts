import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth-helpers";
import { put } from "@vercel/blob";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

const MAGIC_BYTES: Record<string, number[][]> = {
  "image/jpeg": [[0xff, 0xd8, 0xff]],
  "image/png": [[0x89, 0x50, 0x4e, 0x47]],
  "image/gif": [[0x47, 0x49, 0x46, 0x38]],
  "image/webp": [[0x52, 0x49, 0x46, 0x46]],
};

const EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  const signatures = MAGIC_BYTES[mimeType];
  if (!signatures) return false;
  return signatures.some((sig) => sig.every((byte, i) => buffer[i] === byte));
}

export async function POST(request: NextRequest) {
  try {
    const { error, status } = await requireAdmin();
    if (error) {
      return Response.json({ error }, { status });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return Response.json({ error: "Nenhum arquivo enviado" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return Response.json({ error: "Tipo de arquivo nao permitido" }, { status: 400 });
    }

    if (file.size > MAX_SIZE) {
      return Response.json({ error: "Arquivo muito grande (max 5MB)" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!validateMagicBytes(buffer, file.type)) {
      return Response.json(
        { error: "Arquivo invalido - formato nao corresponde ao tipo" },
        { status: 400 }
      );
    }

    const ext = EXT_MAP[file.type] || ".jpg";
    const safeName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`;

    // Use Vercel Blob in production, local filesystem in dev
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`menu/${safeName}`, buffer, {
        access: "public",
        contentType: file.type,
      });
      return Response.json({ url: blob.url }, { status: 201 });
    }

    // Local fallback for development
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, safeName), buffer);

    return Response.json({ url: `/uploads/${safeName}` }, { status: 201 });
  } catch {
    return Response.json({ error: "Erro ao fazer upload" }, { status: 500 });
  }
}
