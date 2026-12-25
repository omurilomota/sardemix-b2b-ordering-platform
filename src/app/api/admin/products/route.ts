import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, variants, categories } from "@/db/schema";
import { eq, asc, desc } from "drizzle-orm";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function guard() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  return null;
}

export async function GET() {
  const g = await guard(); if (g) return g;
  const prods = await db.select().from(products).orderBy(desc(products.id));
  const cats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  const vars = await db.select().from(variants).orderBy(asc(variants.sortOrder));
  return NextResponse.json({
    products: prods.map((p) => ({ ...p, variants: vars.filter((v) => v.productId === p.id) })),
    categories: cats,
  });
}

export async function POST(req: Request) {
  const g = await guard(); if (g) return g;
  const body = await req.json();
  const { name, slug, categoryId, description, imageUrl, featured, active, variants: vs } = body ?? {};
  if (!name?.trim() || !slug?.trim()) return NextResponse.json({ error: "Nome e slug são obrigatórios." }, { status: 400 });
  const [created] = await db.insert(products).values({
    name: String(name).trim(),
    slug: String(slug).trim(),
    categoryId: categoryId ? Number(categoryId) : null,
    description: description ?? null,
    imageUrl: imageUrl ?? null,
    featured: !!featured,
    active: active !== false,
    isDemo: false,
  }).returning();
  if (Array.isArray(vs)) {
    for (const v of vs) {
      if (!v.flavor?.trim() || !v.presentation?.trim()) continue;
      await db.insert(variants).values({
        productId: created.id,
        flavor: String(v.flavor).trim(),
        presentation: String(v.presentation).trim(),
        weightVolume: v.weightVolume || null,
        unit: v.unit || "un",
        qtyPerBox: v.qtyPerBox ? Number(v.qtyPerBox) : null,
        minQty: Math.max(1, Number(v.minQty) || 1),
        packMultiple: Math.max(1, Number(v.packMultiple) || 1),
        priceMode: v.priceMode === "fixo" ? "fixo" : "consulta",
        priceCents: v.priceMode === "fixo" && v.priceCents != null ? Number(v.priceCents) : null,
        availability: v.availability || "disponivel",
      });
    }
  }
  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}

export async function PATCH(req: Request) {
  const g = await guard(); if (g) return g;
  const body = await req.json();
  const { id, name, slug, categoryId, description, imageUrl, featured, active } = body ?? {};
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  await db.update(products).set({
    ...(name !== undefined ? { name: String(name).trim() } : {}),
    ...(slug !== undefined ? { slug: String(slug).trim() } : {}),
    ...(categoryId !== undefined ? { categoryId: categoryId ? Number(categoryId) : null } : {}),
    ...(description !== undefined ? { description: description || null } : {}),
    ...(imageUrl !== undefined ? { imageUrl: imageUrl || null } : {}),
    ...(featured !== undefined ? { featured: !!featured } : {}),
    ...(active !== undefined ? { active: !!active } : {}),
  }).where(eq(products.id, Number(id)));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const g = await guard(); if (g) return g;
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  await db.delete(variants).where(eq(variants.productId, Number(id)));
  await db.delete(products).where(eq(products.id, Number(id)));
  return NextResponse.json({ ok: true });
}
