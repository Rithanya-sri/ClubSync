import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ADMIN_PASSWORD = "admin123";

export async function POST(request: Request) {
  const { password } = await request.json();
  if (password !== ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }
  const cookieStore = await cookies();
  cookieStore.set("clubsync_session", "authenticated", {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  });
  return NextResponse.json({ success: true });
}
