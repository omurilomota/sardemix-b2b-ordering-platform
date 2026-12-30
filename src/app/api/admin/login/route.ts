import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkPassword, signToken, ADMIN_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({}));
  if (!password || !checkPassword(String(password))) {
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }
  const isHttps = req.url.startsWith("https://") || req.headers.get("x-forwarded-proto") === "https";
  const store = await cookies();
  store.set(ADMIN_COOKIE, signToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
    secure: isHttps,
  });
  return NextResponse.json({ ok: true });
}
