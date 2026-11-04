import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAllProducts, createProduct } from "@/lib/products-store";

export async function GET(req: NextRequest) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const products = await getAllProducts(false);
    return NextResponse.json({
      success: true,
      products,
    });
  } catch (err: any) {
    console.error("[Admin Products GET] Error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data software." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, description, price, category, drive_file_id, thumbnail_url } = body;

    if (!title || !description || !price || !drive_file_id) {
      return NextResponse.json(
        { success: false, error: "Judul, deskripsi, harga, dan ID Google Drive wajib diisi." },
        { status: 400 }
      );
    }

    // Sanitize price (support numeric string with dots like "199.000")
    const cleanPrice =
      typeof price === "number"
        ? Math.round(price)
        : parseInt(String(price).replace(/\D/g, ""), 10);

    if (isNaN(cleanPrice) || cleanPrice <= 0) {
      return NextResponse.json(
        { success: false, error: "Nominal harga tidak valid." },
        { status: 400 }
      );
    }

    const created = await createProduct({
      title,
      description,
      price: cleanPrice,
      category: category || "Kasir & Retail",
      drive_file_id,
      thumbnail_url,
    });

    return NextResponse.json({
      success: true,
      message: "Software berhasil ditambahkan ke katalog VPstore.",
      product: created,
    });
  } catch (err: any) {
    console.error("[Admin Products POST] Exception:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menambahkan software." },
      { status: 500 }
    );
  }
}
