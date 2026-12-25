import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { validateBuyer } from "@/lib/order";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { buyer, items } = body ?? {};
    if (!buyer || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
    }
    const errors = validateBuyer({
      name: String(buyer.name ?? ""),
      phone: String(buyer.phone ?? ""),
      company: String(buyer.company ?? ""),
      city: String(buyer.city ?? ""),
      notes: String(buyer.notes ?? ""),
    });
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ error: "Dados do comprador inválidos.", details: errors }, { status: 400 });
    }
    const [saved] = await db.insert(orders).values({
      buyerName: String(buyer.name).trim(),
      buyerPhone: String(buyer.phone).trim(),
      buyerCompany: String(buyer.company ?? "").trim() || null,
      buyerCity: String(buyer.city ?? "").trim() || null,
      notes: String(buyer.notes ?? "").trim() || null,
      items,
    }).returning({ id: orders.id });
    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (err) {
    console.error("orders POST error", err);
    return NextResponse.json({ error: "Erro ao registrar pedido." }, { status: 500 });
  }
}
