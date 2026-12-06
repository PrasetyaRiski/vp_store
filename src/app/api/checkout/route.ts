import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminClient, isSupabaseConfigured } from "@/lib/supabase";
import { getProductById } from "@/lib/products-store";
import { createLocalOrder } from "@/lib/orders-store";
import { validateEmail } from "@/lib/utils";

function generateQrisInvoiceId(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `QRIS-${yy}${mm}${dd}-${suffix}`;
}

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

    // 1. Fetch Product from products store
    const product = await getProductById(productId);

    if (!product || !product.is_active) {
      return NextResponse.json(
        { success: false, error: "Aplikasi / produk tidak ditemukan atau tidak aktif." },
        { status: 404 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const invoiceId = generateQrisInvoiceId();

    // 2. Persist order (Supabase only when explicitly configured; local JSON store is primary)
    let orderId = "";
    if (isSupabaseConfigured()) {
      try {
        const supabase = getAdminClient();
        const { data: orderData, error: orderError } = await supabase
          .from("orders")
          .insert({
            mayar_invoice_id: invoiceId,
            product_id: product.id,
            buyer_email: normalizedEmail,
            amount: product.price,
            status: "PENDING",
            drive_access_granted: false,
          })
          .select("id")
          .single();

        if (!orderError && orderData) {
          orderId = orderData.id;
        } else if (orderError) {
          console.warn("[Checkout API] Supabase order insert notice:", orderError.message);
        }
      } catch (err) {
        console.warn("[Checkout API] Supabase order insert exception:", err);
      }
    }

    const localOrder = await createLocalOrder({
      id: orderId || undefined,
      mayar_invoice_id: invoiceId,
      product_id: product.id,
      buyer_email: normalizedEmail,
      amount: product.price,
      status: "PENDING",
      drive_access_granted: false,
    });

    if (!orderId) {
      orderId = localOrder.id;
    }

    return NextResponse.json({
      success: true,
      orderId,
      invoiceId,
      paymentMethod: "QRIS_MANUAL",
    });
  } catch (error: unknown) {
    console.error("[Checkout API] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}
