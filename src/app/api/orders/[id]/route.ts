import { NextRequest, NextResponse } from "next/server";
import { getAdminClient, isSupabaseConfigured, DEMO_PRODUCTS } from "@/lib/supabase";
import { getLocalOrderById } from "@/lib/orders-store";
import { getProductById } from "@/lib/products-store";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Order ID diperlukan." },
        { status: 400 }
      );
    }

    // 1. Query order from Supabase
    let order: any = null;
    if (isSupabaseConfigured()) {
    try {
      const supabase = getAdminClient();
      const { data: dbOrder, error } = await supabase
        .from("orders")
        .select("*, products (*)")
        .eq("id", id)
        .maybeSingle();

      if (!error && dbOrder) {
        order = dbOrder;
      }
    } catch (_) {}
    }

    // 2. Fallback to Local Orders Store
    if (!order) {
      order = await getLocalOrderById(id);
    }

    if (order) {
      let productData =
        order.products ||
        (await getProductById(order.product_id)) ||
        DEMO_PRODUCTS.find((p) => p.id === order.product_id) ||
        DEMO_PRODUCTS[0];

      if (productData && productData.drive_file_id?.includes("DEMO-")) {
        const localMatch = DEMO_PRODUCTS.find(
          (p) => p.id === productData?.id || p.slug === productData?.slug
        );
        if (localMatch && !localMatch.drive_file_id.includes("DEMO-")) {
          productData = { ...productData, drive_file_id: localMatch.drive_file_id };
        }
      }

      return NextResponse.json({
        success: true,
        order: {
          ...order,
          status: order.status,
          drive_access_granted: Boolean(order.drive_access_granted),
          product: productData,
          products: productData,
        },
      });
    }

    return NextResponse.json(
      { success: false, error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  } catch (err: any) {
    console.error("[Order Detail API] Error fetching order:", err);
    return NextResponse.json(
      { success: false, error: "Gagal mengambil data order." },
      { status: 500 }
    );
  }
}
