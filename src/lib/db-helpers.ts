import { db } from "@/db";
import { categories, products, variants, settings } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import {
  DEMO_CATEGORIES, DEMO_PRODUCTS,
  type CategoryData, type ProductData, type Availability,
} from "./catalog-data";

export interface CatalogResult {
  categories: CategoryData[];
  products: ProductData[];
  source: "db" | "demo";
}

export async function getCatalog(): Promise<CatalogResult> {
  try {
    const [cats, prods, vars] = await Promise.all([
      db.select().from(categories).where(eq(categories.active, true)).orderBy(asc(categories.sortOrder)),
      db.select().from(products).where(eq(products.active, true)).orderBy(asc(products.sortOrder)),
      db.select().from(variants).where(eq(variants.active, true)).orderBy(asc(variants.sortOrder)),
    ]);
    if (prods.length === 0) return { categories: DEMO_CATEGORIES, products: DEMO_PRODUCTS, source: "demo" };
    const catMap = new Map(cats.map((c) => [c.id, { id: c.id, name: c.name, slug: c.slug, description: c.description }]));
    const mapped: ProductData[] = prods.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description ?? "",
      imageUrl: p.imageUrl ?? "/fotos/hero.webp",
      featured: p.featured,
      category: catMap.get(p.categoryId ?? -1) ?? { id: 0, name: "Geral", slug: "geral" },
      variants: vars
        .filter((v) => v.productId === p.id)
        .map((v) => ({
          id: v.id,
          flavor: v.flavor,
          presentation: v.presentation,
          weightVolume: v.weightVolume,
          unit: v.unit,
          qtyPerBox: v.qtyPerBox,
          minQty: v.minQty,
          packMultiple: v.packMultiple,
          priceMode: (v.priceMode === "fixo" ? "fixo" : "consulta") as "consulta" | "fixo",
          priceCents: v.priceCents,
          availability: (v.availability as Availability) ?? "disponivel",
          sku: v.sku,
        })),
    }));
    return { categories: cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description })), products: mapped, source: "db" };
  } catch {
    return { categories: DEMO_CATEGORIES, products: DEMO_PRODUCTS, source: "demo" };
  }
}

export async function getSetting(key: string, fallback: string): Promise<string> {
  try {
    const rows = await db.select().from(settings).where(eq(settings.key, key));
    return rows[0]?.value ?? fallback;
  } catch {
    return fallback;
  }
}

export async function getWhatsAppNumber(): Promise<string> {
  const fromDb = await getSetting("whatsapp_number", "");
  if (fromDb) return fromDb;
  return process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || process.env.WHATSAPP_NUMBER || "";
}

export async function getSettingsMap(): Promise<Record<string, string>> {
  try {
    const rows = await db.select().from(settings);
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    return {};
  }
}
