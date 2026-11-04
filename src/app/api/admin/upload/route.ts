import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import fs from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  // 1. Verify admin session
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file yang diunggah." },
        { status: 400 }
      );
    }

    // 2. Validate file type (Supports JPG, PNG, WEBP, GIF, and SVG)
    const MIME_TO_EXT: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
      "image/svg+xml": "svg",
    };

    let ext = MIME_TO_EXT[file.type];

    // Fallback: Check original file name extension if mime type is generic
    if (!ext && file.name) {
      const nameParts = file.name.split(".");
      const candidateExt = nameParts[nameParts.length - 1].toLowerCase();
      if (["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(candidateExt)) {
        ext = candidateExt === "jpeg" ? "jpg" : candidateExt;
      }
    }

    if (!ext) {
      return NextResponse.json(
        {
          success: false,
          error: "Format file tidak didukung. Harap upload gambar JPG, PNG, WEBP, atau SVG.",
        },
        { status: 400 }
      );
    }

    // 3. Validate size (Max 10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, error: "Ukuran gambar terlalu besar (Maksimal 10MB)." },
        { status: 400 }
      );
    }

    // 4. Create uploads directory if not exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    // 5. Generate safe unique filename using the strictly validated extension
    const filename = `software_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const filePath = path.join(uploadsDir, filename);

    // 6. Write file buffer to local disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await fs.writeFile(filePath, buffer);

    console.log(`[Upload API] Successfully saved local image: /uploads/${filename}`);

    return NextResponse.json({
      success: true,
      url: `/uploads/${filename}`,
      filename,
      size: file.size,
    });
  } catch (error: any) {
    console.error("[Upload API] Error saving file:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mengunggah foto ke server lokal." },
      { status: 500 }
    );
  }
}
