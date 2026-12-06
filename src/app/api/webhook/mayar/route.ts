import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: "Webhook Mayar sudah dinonaktifkan. VPstore menggunakan pembayaran QRIS manual.",
    },
    { status: 410 }
  );
}
