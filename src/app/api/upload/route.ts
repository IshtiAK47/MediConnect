import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const formData = await req.formData();
  const file = formData.get("file") as File;

  if (!file) return buildApiError("No file provided", 400);

  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "application/pdf"];
  if (!allowedTypes.includes(file.type)) {
    return buildApiError("Invalid file type. Only images and PDFs are allowed.", 400);
  }

  if (file.size > 10 * 1024 * 1024) {
    return buildApiError("File too large. Maximum size is 10MB.", 400);
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = path.extname(file.name) || ".bin";
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");

  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), buffer);

  const url = `/uploads/${filename}`;
  return buildApiSuccess({ url, filename, size: file.size, type: file.type }, 201);
}
