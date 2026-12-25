import type { VariantData } from "./catalog-data";

export interface OrderItem {
  productId: number;
  productName: string;
  variantId: number;
  flavor: string;
  presentation: string;
  unit: string;
  qty: number;
  minQty: number;
  packMultiple: number;
  priceMode: "consulta" | "fixo";
  priceCents: number | null;
}

export interface BuyerData {
  name: string;
  phone: string;
  company: string;
  city: string;
  notes: string;
}

export function validateQty(qty: number, minQty: number, packMultiple: number): string | null {
  if (!Number.isFinite(qty) || qty <= 0) return "Informe uma quantidade válida.";
  if (qty < minQty) return `Quantidade mínima: ${minQty} ${minQty === 1 ? "unidade" : "unidades"}.`;
  if (packMultiple > 1 && qty % packMultiple !== 0)
    return `Este item é vendido em múltiplos de ${packMultiple}.`;
  return null;
}

export function adjustQty(qty: number, minQty: number, packMultiple: number, delta: number): number {
  const next = Math.max(minQty, qty + delta);
  if (packMultiple > 1) {
    // arredonda para o próximo múltiplo válido
    const steps = Math.ceil(next / packMultiple);
    return Math.max(minQty, steps * packMultiple);
  }
  return next;
}

export function validateBuyer(b: BuyerData): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!b.name.trim() || b.name.trim().length < 3) errors.name = "Informe seu nome ou nome da empresa (mín. 3 caracteres).";
  const digits = b.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 11) errors.phone = "Informe um WhatsApp válido com DDD (10 ou 11 dígitos).";
  return errors;
}

export function buildWhatsAppMessage(items: OrderItem[], buyer: BuyerData): string {
  const lines: string[] = [];
  lines.push("🛒 *NOVO PEDIDO — SARDEMIX DISTRIBUIDORA*");
  lines.push("--------------------------------");
  items.forEach((it, i) => {
    lines.push(`${i + 1}. *${it.productName}*`);
    lines.push(`   Sabor: ${it.flavor}`);
    lines.push(`   Apresentação: ${it.presentation}`);
    lines.push(`   Quantidade: ${it.qty} ${it.unit}${it.priceMode === "fixo" && it.priceCents != null ? ` — ${(it.priceCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} cada` : " — preço sob consulta"}`);
  });
  lines.push("--------------------------------");
  lines.push(`👤 *Comprador:* ${buyer.name}`);
  if (buyer.company.trim()) lines.push(`🏢 *Empresa:* ${buyer.company}`);
  if (buyer.city.trim()) lines.push(`📍 *Cidade:* ${buyer.city}`);
  lines.push(`📱 *Telefone:* ${buyer.phone}`);
  if (buyer.notes.trim()) lines.push(`📝 *Observações:* ${buyer.notes}`);
  lines.push("");
  lines.push("Aguardo confirmação de disponibilidade e condições comerciais. Obrigado!");
  return lines.join("\n");
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function variantKey(productId: number, variantId: number): string {
  return `${productId}:${variantId}`;
}

export function itemFromVariant(
  productId: number,
  productName: string,
  variant: VariantData,
  qty: number,
): OrderItem {
  return {
    productId, productName, variantId: variant.id,
    flavor: variant.flavor, presentation: variant.presentation,
    unit: variant.unit, qty,
    minQty: variant.minQty, packMultiple: variant.packMultiple,
    priceMode: variant.priceMode, priceCents: variant.priceCents,
  };
}
