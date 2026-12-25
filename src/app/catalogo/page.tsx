import { Suspense } from "react";
import { getCatalog } from "@/lib/db-helpers";
import { CatalogClient } from "./CatalogClient";
import { DemoBanner } from "@/components/DemoBanner";

export const dynamic = "force-dynamic";

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categories, products } = await getCatalog();
  const sp = await searchParams;
  return (
    <div>
      <DemoBanner />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <h1 className="text-3xl font-bold text-forest sm:text-4xl">Catálogo</h1>
        <p className="mt-2 max-w-2xl text-forest/65">
          Sorvetes em pote, picolés, palitos, massas e açaí para revenda. Busque por produto ou
          sabor, filtre por categoria e monte seu pedido.
        </p>
        <Suspense>
          <CatalogClient categories={categories} products={products} initialCategory={sp.categoria ?? ""} />
        </Suspense>
      </div>
    </div>
  );
}
