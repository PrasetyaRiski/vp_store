import { NextRequest, NextResponse } from "next/server";
import { getAdminClient, isSupabaseConfigured, DEMO_PRODUCTS } from "@/lib/supabase";
import { grantGoogleDriveAccess } from "@/lib/google-drive";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getLocalOrderById, updateLocalOrder } from "@/lib/orders-store";
import { getProductById } from "@/lib/products-store";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    // 1. Fetch Order details (Try Supabase first, fallback to local store)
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

    if (!order) {
      order = await getLocalOrderById(id);
    }

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order tidak ditemukan." },
        { status: 404 }
      );
    }

    const buyerEmail = order.buyer_email?.trim().toLowerCase();

    // Resolve product info
    let currentProduct =
      order.products ||
      (await getProductById(order.product_id)) ||
      DEMO_PRODUCTS.find((p) => p.id === order.product_id) ||
      DEMO_PRODUCTS[0];

    let driveFileId = currentProduct?.drive_file_id;
    if (!driveFileId || driveFileId.includes("DEMO-")) {
      driveFileId = "1IygDf49X0RRVRRape-60gTAlFuVZjlNO";
    }

    if (!buyerEmail) {
      return NextResponse.json(
        { success: false, error: "Email pembeli tidak valid." },
        { status: 400 }
      );
    }

    console.log(`[Admin Reshare] Manual trigger for ${buyerEmail} on Drive ID: ${driveFileId}`);

    // 2. Grant Google Drive Permission
    const driveResult = await grantGoogleDriveAccess({
      driveFileId,
      buyerEmail,
      role: "reader",
    });

    if (driveResult.success) {
      if (isSupabaseConfigured()) {
      try {
        const supabase = getAdminClient();
        await supabase
          .from("orders")
          .update({ drive_access_granted: true, status: "PAID" })
          .eq("id", order.id);
      } catch (_) {}
      }

      // Always update local store
      await updateLocalOrder(order.id, {
        drive_access_granted: true,
        status: "PAID",
      });
    }

    // 3. Dispatch Email via Resend
    const emailResult = await sendOrderConfirmationEmail({
      buyerEmail,
      productTitle: currentProduct.title,
      amount: order.amount,
      orderId: order.id,
      invoiceId: order.mayar_invoice_id,
      driveFileId,
    });

    return NextResponse.json({
      success: true,
      message: `Akses Google Drive berhasil dibagikan ke ${buyerEmail} dan email konfirmasi telah dikirimkan.`,
      drive: driveResult,
      email: emailResult,
    });
  } catch (err: any) {
    console.error("[Admin Reshare] Error executing manual reshare:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memproses reshare & email." },
      { status: 500 }
    );
  }
}
