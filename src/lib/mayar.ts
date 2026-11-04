import { MayarInvoiceRequest, MayarInvoiceResponse } from "@/types";

const MAYAR_API_KEY = process.env.MAYAR_API_KEY;
const MAYAR_API_URL = process.env.MAYAR_API_URL || "https://api.mayar.id/hl/v1";
const MAYAR_WEBHOOK_TOKEN = process.env.MAYAR_WEBHOOK_TOKEN;

/**
 * Creates a payment link/invoice on Mayar.
 * Docs: https://docs.mayar.id
 */
export async function createMayarPaymentLink(
  params: MayarInvoiceRequest
): Promise<{ success: boolean; data?: MayarInvoiceResponse["data"]; error?: string }> {
  // If no Mayar API key is provided, provide a simulated checkout link for local testing & demos
  if (!MAYAR_API_KEY || MAYAR_API_KEY.includes("your-mayar-api-key")) {
    console.warn(
      "[Mayar] MAYAR_API_KEY is missing or placeholder. Redirecting to payment simulator for end-to-end testing."
    );

    const mockInvoiceId = `inv_mock_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const redirectUrlObj = new URL(params.redirectUrl);
    const origin = redirectUrlObj.origin;

    const simulatorUrl = new URL(`${origin}/simulator/pay`);
    simulatorUrl.searchParams.set("order_id", String(params.metadata?.orderId || ""));
    simulatorUrl.searchParams.set("invoice_id", mockInvoiceId);
    simulatorUrl.searchParams.set("product_id", String(params.metadata?.productId || ""));
    simulatorUrl.searchParams.set("amount", String(params.amount));
    simulatorUrl.searchParams.set("email", params.customerEmail);
    simulatorUrl.searchParams.set("desc", params.description);

    return {
      success: true,
      data: {
        id: mockInvoiceId,
        link: simulatorUrl.toString(),
        amount: params.amount,
        status: "PENDING",
      },
    };
  }

  try {
    const payload = {
      name: params.customerName || "Customer",
      email: params.customerEmail,
      amount: params.amount,
      description: params.description,
      redirectUrl: params.redirectUrl,
      // Metadata can be retrieved on webhook execution
      metadata: params.metadata || {},
    };

    const response = await fetch(`${MAYAR_API_URL}/payment/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${MAYAR_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error("[Mayar] API error response:", result);
      return {
        success: false,
        error: result?.messages || result?.error || `Mayar HTTP error ${response.status}`,
      };
    }

    // Mayar response structure: { statusCode: 200, data: { id, link, amount, ... } }
    return {
      success: true,
      data: result.data || result,
    };
  } catch (error: any) {
    console.error("[Mayar] Network or parsing exception:", error);
    return {
      success: false,
      error: error.message || "Failed to communicate with Mayar Payment Gateway",
    };
  }
}

/**
 * Validates Mayar Webhook authentication.
 * Mayar passes a verification token in the headers, commonly 'x-mayar-token' or bearer token.
 */
export function verifyMayarWebhookToken(tokenFromHeader?: string | null): boolean {
  const isDev = process.env.NODE_ENV !== "production";
  const isPlaceholder =
    !MAYAR_WEBHOOK_TOKEN || MAYAR_WEBHOOK_TOKEN === "your-mayar-webhook-secret-token";

  // Only allow simulator token in development environment with unconfigured webhook secret
  if (isDev && isPlaceholder && tokenFromHeader === "simulator-secret-token") {
    console.warn("[Mayar Webhook] Authorized via local development simulator token.");
    return true;
  }

  if (!MAYAR_WEBHOOK_TOKEN || !tokenFromHeader) {
    return false;
  }

  return tokenFromHeader.trim() === MAYAR_WEBHOOK_TOKEN.trim();
}
