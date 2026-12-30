import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Snowflake, Store } from "lucide-react";
import { getCatalog } from "@/lib/db-helpers";
import { ProductCard } from "@/components/ProductCard";
import { DemoBanner } from "@/components/DemoBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { categories, products } = await getCatalog();
  const featured = products.filter((p) => p.featured).slice(0, 6);

  return (
    <div>
      <DemoBanner />

      {/* HERO */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-14">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-lg bg-forest px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-mango">
              <Snowflake className="h-3.5 w-3.5" /> Junqueirópolis/SP
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] tracking-tight text-forest sm:text-5xl lg:text-6xl">
              Sorvetes e gelados para <span className="text-coral">revender</span>.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-forest/70">
              Escolha os produtos, monte seu pedido e envie pelo WhatsApp.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/catalogo" className="inline-flex items-center gap-2 rounded-lg bg-coral px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#d14e30]">
                Ver catálogo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/revenda" className="inline-flex items-center gap-2 rounded-lg border-2 border-forest px-6 py-3.5 font-bold text-forest transition hover:bg-forest hover:text-cream">
                <Store className="h-4 w-4" /> Revenda
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-sm">
            <Image src="/fotos/hero.webp" alt="Sorvetes e gelados em exposição" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {categories.map((c) => (
            <Link key={c.id} href={`/catalogo?categoria=${c.slug}`} className="shrink-0 rounded-lg border border-forest/15 bg-white px-5 py-3 text-sm font-bold text-forest transition hover:border-forest hover:bg-forest hover:text-cream">
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold text-forest sm:text-3xl">Produtos em destaque</h2>
          <Link href="/catalogo" className="inline-flex items-center gap-1 text-sm font-bold text-coral hover:underline">Ver todos <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, index) => <ProductCard key={p.id} product={p} priority={index < 2} />)}
        </div>
      </section>

      {/* REVENDA CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl bg-forest p-8 text-cream">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Tem um comércio e quer revender?</h2>
            <p className="mt-1 text-sm text-cream/75">Atendimento comercial para mercados, sorveterias e lanchonetes.</p>
          </div>
          <Link href="/revenda" className="rounded-lg bg-mango px-6 py-3 font-bold text-forest-deep transition hover:bg-[#ffb93d]">Solicitar atendimento</Link>
        </div>
      </section>
    </div>
  );
}
