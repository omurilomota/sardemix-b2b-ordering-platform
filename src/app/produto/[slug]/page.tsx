import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/db-helpers";
import { ProductDetailClient } from "./ProductDetailClient";
import { DemoBanner } from "@/components/DemoBanner";

export const dynamic = "force-dynamic";

export default async function ProdutoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <div>
      <DemoBanner />
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <nav className="text-sm text-forest/60" aria-label="Trilha de navegação">
          <Link href="/" className="hover:underline">Início</Link> {" / "}
          <Link href="/catalogo" className="hover:underline">Catálogo</Link> {" / "}
          <Link href={`/catalogo?categoria=${product.category.slug}`} className="hover:underline">{product.category.name}</Link> {" / "}
          <span className="font-semibold text-forest">{product.name}</span>
        </nav>
        <ProductDetailClient product={product} />
      </div>
    </div>
  );
}
