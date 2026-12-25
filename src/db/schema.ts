import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  sortOrder: integer("sort_order").default(0).notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  categoryId: integer("category_id").references(() => categories.id),
  description: text("description"),
  imageUrl: text("image_url"),
  featured: boolean("featured").default(false).notNull(),
  active: boolean("active").default(true).notNull(),
  isDemo: boolean("is_demo").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const variants = pgTable("variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  flavor: text("flavor").notNull(),
  presentation: text("presentation").notNull(),
  weightVolume: text("weight_volume"),
  unit: text("unit").notNull().default("un"),
  qtyPerBox: integer("qty_per_box"),
  minQty: integer("min_qty").default(1).notNull(),
  packMultiple: integer("pack_multiple").default(1).notNull(),
  priceMode: text("price_mode").default("consulta").notNull(), // consulta | fixo
  priceCents: integer("price_cents"),
  availability: text("availability").default("disponivel").notNull(), // disponivel | sob_consulta | indisponivel
  sku: text("sku"),
  active: boolean("active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  buyerName: text("buyer_name").notNull(),
  buyerPhone: text("buyer_phone").notNull(),
  buyerCompany: text("buyer_company"),
  buyerCity: text("buyer_city"),
  notes: text("notes"),
  items: jsonb("items").notNull(),
  status: text("status").default("enviado_whatsapp").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Variant = typeof variants.$inferSelect;
export type Order = typeof orders.$inferSelect;
