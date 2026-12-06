import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { deleteLocalOrder } from "@/lib/orders-store";
import { getAdminClient, isSupabaseConfigured } from "@/lib/supabase";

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

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Order ID diperlukan." },
        { status: 400 }
      );
    }

    // 1. Delete from local orders store & add to blacklist
    await deleteLocalOrder(id);

    // 2. Try deleting from Supabase
    if (isSupabaseConfigured()) {
    try {
      const supabase = getAdminClient();
      await supabase.from("orders").delete().eq("id", id);
    } catch (dbErr) {
      console.warn("[Admin Order DELETE] Supabase delete notice:", dbErr);
    }
    }

    return NextResponse.json({
      success: true,
      message: "Pesanan berhasil dihapus secara permanen dari riwayat transaksi.",
    });
  } catch (err: any) {
    console.error("[Admin Order DELETE] Exception:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menghapus pesanan." },
      { status: 500 }
    );
  }
}
