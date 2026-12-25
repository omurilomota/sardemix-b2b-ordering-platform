import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function guard() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  return null;
}

export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const { name, slug, description } = await req.json();
  if (!name?.trim() || !slug?.trim()) return NextResponse.json({ error: "Nome e slug são obrigatórios." }, { status: 400 });
  const [created] = await db.insert(categories).values({
    name: String(name).trim(), slug: String(slug).trim(), description: description || null,
  }).returning();
  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}

export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  await db.delete(categories).where(eq(categories.id, Number(id)));
  return NextResponse.json({ ok: true });
}
