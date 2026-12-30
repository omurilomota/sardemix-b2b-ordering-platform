import "dotenv/config";
import { Pool } from "pg";
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from "../src/lib/catalog-data.ts";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL_UNPOOLED não configurada");

const isNeon = url.includes("neon.tech") || url.includes("sslmode=require");
const pool = new Pool({ connectionString: url, ssl: isNeon ? { rejectUnauthorized: false } : undefined });

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const catIds = new Map();
    for (const [i, c] of DEMO_CATEGORIES.entries()) {
      const { rows } = await client.query(
        `INSERT INTO categories (name, slug, description, sort_order, active)
         VALUES ($1,$2,$3,$4,true)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [c.name, c.slug, c.description, i + 1],
      );
      catIds.set(c.slug, rows[0].id);
    }

    for (const [i, p] of DEMO_PRODUCTS.entries()) {
      const { rows } = await client.query(
        `INSERT INTO products (name, slug, category_id, description, image_url, featured, active, is_demo, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,true,true,$7)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           category_id = EXCLUDED.category_id,
           description = EXCLUDED.description,
           image_url = EXCLUDED.image_url,
           featured = EXCLUDED.featured
         RETURNING id`,
        [p.name, p.slug, catIds.get(p.category.slug), p.description, p.imageUrl, p.featured, i + 1],
      );
      const productId = rows[0].id;

      await client.query("DELETE FROM variants WHERE product_id = $1", [productId]);
      for (const [j, v] of p.variants.entries()) {
        await client.query(
          `INSERT INTO variants (product_id, flavor, presentation, weight_volume, unit, qty_per_box,
             min_qty, pack_multiple, price_mode, price_cents, availability, sku, active, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true,$13)`,
          [
            productId, v.flavor, v.presentation, v.weightVolume, v.unit, v.qtyPerBox,
            v.minQty, v.packMultiple, v.priceMode, v.priceCents, v.availability, v.sku, j + 1,
          ],
        );
      }
    }

    await client.query(
      `INSERT INTO settings (key, value) VALUES
         ('delivery_info', 'Regiões atendidas e condições de entrega a confirmar com a Sardemix.'),
         ('commercial_info', 'Condições comerciais e preços sob consulta.'),
         ('hours', 'Seg a Sex, horário comercial')
       ON CONFLICT (key) DO NOTHING`,
    );

    await client.query("COMMIT");
    const counts = await client.query(
      `SELECT
         (SELECT count(*) FROM categories) AS categories,
         (SELECT count(*) FROM products) AS products,
         (SELECT count(*) FROM variants) AS variants,
         (SELECT count(*) FROM settings) AS settings,
         (SELECT count(*) FROM orders) AS orders`,
    );
    console.log("SEED OK:", counts.rows[0]);
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => { console.error("SEED ERRO:", e.message); process.exit(1); });
