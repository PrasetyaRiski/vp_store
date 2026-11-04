import { NextRequest, NextResponse } from "next/server";
import { getAdminClient, DEMO_PRODUCTS } from "@/lib/supabase";
import { grantGoogleDriveAccess } from "@/lib/google-drive";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { verifyMayarWebhookToken } from "@/lib/mayar";
import { MayarWebhookPayload } from "@/types";

export async function POST(req: NextRequest) {
  try {
    // 1. Webhook Security / Token Verification
    const authHeader =
      req.headers.get("x-mayar-token") ||
      req.headers.get("authorization")?.replace("Bearer ", "") ||
      req.headers.get("x-callback-token");

    const isValidToken = verifyMayarWebhookToken(authHeader);
    if (!isValidToken) {
      console.warn("[Mayar Webhook] Unauthorized webhook attempt. Invalid token.");
      return NextResponse.json(
        { success: false, error: "Invalid webhook signature or authorization token." },
        { status: 401 }
      );
    }

    const payload: MayarWebhookPayload = await req.json();
    console.log("[Mayar Webhook] Received payload event:", payload?.event, "status:", payload?.status);

    // 2. Identify transaction details and status
    // Mayar events: "payment.received", "invoice.paid", "payment.success"
    const eventType = payload.event?.toLowerCase() || "";
    const rawStatus = (payload.data?.status || payload.status || "").toUpperCase();

    const isPaid =
      eventType.includes("payment.received") ||
      eventType.includes("invoice.paid") ||
      eventType.includes("payment.success") ||
      rawStatus === "PAID" ||
      rawStatus === "SETTLED" ||
      rawStatus === "SUCCESS";

    if (!isPaid) {
      console.log(`[Mayar Webhook] Event '${eventType}' with status '${rawStatus}' is not a settled payment. Skipping.`);
      return NextResponse.json({ received: true, message: "Ignored non-completion event." });
    }

    const mayarInvoiceId = payload.data?.id || payload.data?.invoiceId || payload.id || payload.invoiceId;
    const metadata = payload.data?.metadata;
    const orderIdFromMeta = metadata?.orderId;
    const buyerEmailFromPayload = payload.data?.customerEmail || payload.customerEmail || metadata?.buyerEmail;

    if (!mayarInvoiceId && !orderIdFromMeta) {
      console.error("[Mayar Webhook] Unable to find invoice ID or orderId in payload:", payload);
      return NextResponse.json(
        { success: false, error: "Missing invoice identifier in webhook payload." },
        { status: 400 }
      );
    }

    const supabase = getAdminClient();

    // 3. Find the Order in Supabase
    let order: any = null;
    let query = supabase.from("orders").select("*, products (*)");

    if (orderIdFromMeta) {
      query = query.eq("id", orderIdFromMeta);
    } else if (mayarInvoiceId) {
      query = query.eq("mayar_invoice_id", mayarInvoiceId);
    }

    const { data: orderData, error: orderFetchError } = await query.maybeSingle();

    if (orderFetchError) {
      console.error("[Mayar Webhook] Error querying order from Supabase:", orderFetchError);
    } else {
      order = orderData;
    }

    // Determine target buyer email and product details
    const targetEmail = (order?.buyer_email || buyerEmailFromPayload || "").trim().toLowerCase();
    const orderId = order?.id || orderIdFromMeta || `ord_${Date.now()}`;
    const invoiceId = mayarInvoiceId || order?.mayar_invoice_id || "N/A";
    const amount = order?.amount || payload.data?.amount || payload.amount || 0;

    // Find product details
    let product = order?.products;
    if (!product && metadata?.productId) {
      const { data: productData } = await supabase
        .from("products")
        .select("*")
        .eq("id", metadata.productId)
        .maybeSingle();
      product = productData;
    }

    // Fallback to DEMO_PRODUCTS if database is in mock/dev mode
    if (!product) {
      product = DEMO_PRODUCTS.find((p) => p.id === (order?.product_id || metadata?.productId)) || DEMO_PRODUCTS[0];
    }

    const productTitle = product?.title || "Software Aplikasi VPstore";
    let driveFileId = product?.drive_file_id;
    if (!driveFileId || driveFileId.includes("DEMO-")) {
      const localMatch = DEMO_PRODUCTS.find((p) => p.id === product?.id || p.slug === product?.slug) || DEMO_PRODUCTS[0];
      driveFileId = localMatch.drive_file_id;
    }

    console.log(`[Mayar Webhook] Processing fulfillment for: ${targetEmail}, Order: ${orderId}, Drive ID: ${driveFileId}`);

    // 4. Update Order Status to 'PAID' in Supabase
    try {
      await supabase
        .from("orders")
        .update({
          status: "PAID",
          amount: amount,
        })
        .match(orderIdFromMeta ? { id: orderIdFromMeta } : { mayar_invoice_id: mayarInvoiceId });
    } catch (err) {
      console.warn("[Mayar Webhook] Supabase status update warning:", err);
    }

    // 5. Grant Google Drive Permission to Buyer's Gmail
    let driveAccessGranted = false;
    if (targetEmail && driveFileId) {
      const driveResult = await grantGoogleDriveAccess({
        driveFileId,
        buyerEmail: targetEmail,
        role: "reader",
      });

      driveAccessGranted = driveResult.success;

      if (driveResult.success) {
        console.log(`[Mayar Webhook] Google Drive access granted successfully to ${targetEmail}`);
        // Record drive_access_granted in database
        try {
          await supabase
            .from("orders")
            .update({ drive_access_granted: true })
            .match(orderIdFromMeta ? { id: orderIdFromMeta } : { mayar_invoice_id: mayarInvoiceId });
        } catch (dbErr) {
          console.warn("[Mayar Webhook] Failed to update drive_access_granted flag:", dbErr);
        }
      } else {
        console.error(`[Mayar Webhook] Failed to grant Google Drive access: ${driveResult.error}`);
      }
    } else {
      console.warn("[Mayar Webhook] Missing targetEmail or driveFileId, skipping Google Drive API call.");
    }

    // 6. Dispatch Transactional Confirmation Email via Resend
    if (targetEmail) {
      try {
        await sendOrderConfirmationEmail({
          buyerEmail: targetEmail,
          productTitle,
          amount,
          orderId,
          invoiceId,
          driveFileId,
        });
        console.log(`[Mayar Webhook] Confirmation email sent to ${targetEmail}`);
      } catch (emailErr) {
        console.error("[Mayar Webhook] Error sending Resend confirmation email:", emailErr);
      }
    }

    return NextResponse.json({
      received: true,
      status: "PAID",
      orderId,
      driveAccessGranted,
    });
  } catch (error: any) {
    console.error("[Mayar Webhook] Unexpected runtime error in webhook:", error);
    return NextResponse.json(
      { success: false, error: "Internal webhook processing exception." },
      { status: 500 }
    );
  }
}
