import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getUnifiedOrders } from "@/lib/orders-store";

export async function GET(req: NextRequest) {
  const isAuth = await verifyAdminSession();
  if (!isAuth) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Fetch Unified Orders (Supabase + Local JSON store)
    const orderList = await getUnifiedOrders();

    // 2. Calculate summary statistics
    let totalRevenue = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let failedCount = 0;
    let driveGrantedCount = 0;

    orderList.forEach((order) => {
      if (order.status === "PAID") {
        totalRevenue += order.amount || 0;
        paidCount++;
      } else if (order.status === "PENDING") {
        pendingCount++;
      } else if (order.status === "FAILED") {
        failedCount++;
      }

      if (order.drive_access_granted) {
        driveGrantedCount++;
      }
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders: orderList.length,
        paidCount,
        pendingCount,
        failedCount,
        driveGrantedCount,
      },
      orders: orderList,
    });
  } catch (err: any) {
    console.error("[Admin Orders API] Exception:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat daftar pesanan." },
      { status: 500 }
    );
  }
}
