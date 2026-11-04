import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkPassword, getExpectedToken, getCookieName, verifyAdminSession } from "@/lib/admin-auth";

export async function GET() {
  const isAuth = await verifyAdminSession();
  return NextResponse.json({ authenticated: isAuth });
}

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();

    if (!password || !checkPassword(password)) {
      return NextResponse.json(
        { success: false, error: "Password admin salah." },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set({
      name: getCookieName(),
      value: getExpectedToken(),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({ success: true, message: "Login berhasil." });
  } catch (error: any) {
    console.error("[Admin Auth API] Error:", error);
    return NextResponse.json(
      { success: false, error: "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(getCookieName());
  return NextResponse.json({ success: true, message: "Logout berhasil." });
}
