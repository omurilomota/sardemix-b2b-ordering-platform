import { NextResponse } from "next/server";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { getSettingsMap } from "@/lib/db-helpers";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED = ["whatsapp_number", "delivery_info", "commercial_info", "hours"];

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  return NextResponse.json(await getSettingsMap());
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  const body = await req.json();
  for (const key of ALLOWED) {
    if (body[key] === undefined) continue;
    const value = String(body[key]).trim();
    if (key === "whatsapp_number" && value && value.replace(/\D/g, "").length < 10) {
      return NextResponse.json({ error: "WhatsApp inválido: informe DDD + número (mín. 10 dígitos) ou deixe vazio." }, { status: 400 });
    }
    await db.insert(settings).values({ key, value })
      .onConflictDoUpdate({ target: settings.key, set: { value } });
  }
  return NextResponse.json({ ok: true });
}
