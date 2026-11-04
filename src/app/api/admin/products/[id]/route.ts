import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { updateProduct, deleteProduct } from "@/lib/products-store";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const { title, description, price, category, drive_file_id, thumbnail_url, is_active } = body;

    const updates: Record<string, any> = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) {
      updates.price =
        typeof price === "number"
          ? Math.round(price)
          : parseInt(String(price).replace(/\D/g, ""), 10);
    }
    if (category !== undefined) updates.category = category;
    if (drive_file_id !== undefined) updates.drive_file_id = drive_file_id;
    if (thumbnail_url !== undefined) updates.thumbnail_url = thumbnail_url;
    if (is_active !== undefined) updates.is_active = is_active;

    const updated = await updateProduct(id, updates);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Software tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Data software berhasil diperbarui.",
      product: updated,
    });
  } catch (err: any) {
    console.error("[Admin Product PUT] Error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memperbarui data software." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const permanent = searchParams.get("permanent") === "true";

    await deleteProduct(id, permanent);

    return NextResponse.json({
      success: true,
      message: permanent
        ? "Software berhasil dihapus permanen dari katalog."
        : "Software berhasil dinonaktifkan dari katalog.",
    });
  } catch (err: any) {
    console.error("[Admin Product DELETE] Error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menghapus software." },
      { status: 500 }
    );
  }
}
