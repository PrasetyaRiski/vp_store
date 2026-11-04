import { NextRequest, NextResponse } from "next/server";
import { getAdminClient, DEMO_PRODUCTS } from "@/lib/supabase";
import { getProductById } from "@/lib/products-store";
import { createLocalOrder, updateLocalOrder } from "@/lib/orders-store";
import { createMayarPaymentLink } from "@/lib/mayar";
import { validateEmail } from "@/lib/utils";
import { grantGoogleDriveAccess } from "@/lib/google-drive";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { Product } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, email } = body;

    if (!productId || !email) {
      return NextResponse.json(
        { success: false, error: "Product ID dan Email wajib diisi." },
        { status: 400 }
      );
    }

    // Validate email format and Gmail domain
    const emailValidation = validateEmail(email, true);
    if (!emailValidation.isValid) {
      return NextResponse.json(
        { success: false, error: emailValidation.message },
        { status: 422 }
      );
    }

    const supabase = getAdminClient();

    // 1. Fetch Product from products store (Supabase or local store)
    const product = await getProductById(productId);

    if (!product || !product.is_active) {
      return NextResponse.json(
        { success: false, error: "Aplikasi / produk tidak ditemukan atau tidak aktif." },
        { status: 404 }
      );
    }

    // 2. Prepare Order Details
    const initialInvoiceId = `temp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // 3. Create initial order record (Hybrid: Supabase with Local Store Fallback)
    let orderId = "";
    try {
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          mayar_invoice_id: initialInvoiceId,
          product_id: product.id,
          buyer_email: email.trim().toLowerCase(),
          amount: product.price,
          status: "PENDING",
          drive_access_granted: false,
        })
        .select("id")
        .single();

      if (!orderError && orderData) {
        orderId = orderData.id;
      } else if (orderError) {
        console.warn("[Checkout API] Supabase order insert notice (using local order fallback):", orderError.message);
      }
    } catch (err) {
      console.warn("[Checkout API] Supabase order insert exception:", err);
    }

    // Always persist to local orders store (serves as primary backup & local product authority)
    const localOrder = await createLocalOrder({
      id: orderId || undefined,
      mayar_invoice_id: initialInvoiceId,
      product_id: product.id,
      buyer_email: email.trim().toLowerCase(),
      amount: product.price,
      status: "PENDING",
      drive_access_granted: false,
    });

    if (!orderId) {
      orderId = localOrder.id;
    }

    // 4. Request Mayar Payment Link
    const redirectUrl = `${origin}/success?order_id=${orderId}`;
    const mayarRes = await createMayarPaymentLink({
      amount: product.price,
      customerEmail: email.trim().toLowerCase(),
      customerName: email.split("@")[0],
      description: `Pembelian Software VPstore: ${product.title}`,
      redirectUrl: redirectUrl,
      metadata: {
        orderId,
        productId: product.id,
        buyerEmail: email.trim().toLowerCase(),
      },
    });

    if (!mayarRes.success || !mayarRes.data) {
      return NextResponse.json(
        {
          success: false,
          error: mayarRes.error || "Gagal membuat invoice tagihan di Mayar.",
        },
        { status: 502 }
      );
    }

    const { id: actualInvoiceId, link: paymentUrl } = mayarRes.data;

    // 5. Update Order with actual Mayar invoice ID (in Supabase and Local Store)
    try {
      await supabase
        .from("orders")
        .update({ mayar_invoice_id: actualInvoiceId })
        .eq("id", orderId);
    } catch (err) {
      console.warn("[Checkout API] Supabase order update warning:", err);
    }

    // Always sync invoice ID to local orders store
    await updateLocalOrder(orderId, { mayar_invoice_id: actualInvoiceId });

    return NextResponse.json({
      success: true,
      orderId,
      invoiceId: actualInvoiceId,
      paymentUrl,
    });
  } catch (error: any) {
    console.error("[Checkout API] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}
