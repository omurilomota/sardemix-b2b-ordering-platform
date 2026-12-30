import Link from "next/link";
import { Store, ArrowRight } from "lucide-react";
import { getCatalog } from "@/lib/db-helpers";
import { DemoBanner } from "@/components/DemoBanner";

export const dynamic = "force-dynamic";

export default async function RevendaPage() {
  const { categories } = await getCatalog();
  return (
    <div>
      <DemoBanner />
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <p className="inline-flex items-center gap-2 rounded-lg bg-forest px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-mango">
          <Store className="h-3.5 w-3.5" /> Para revendedores
        </p>
        <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight text-forest sm:text-5xl">
          Revenda sorvetes e gelados direto da fábrica.
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-forest/70">
          Atendemos mercados, sorveterias, lanchonetes e padarias. Monte seu pedido e fale com nossa equipe comercial.
        </p>

        <div className="mt-8 rounded-xl border border-forest/10 bg-white p-6">
          <h2 className="text-xl font-bold text-forest">Linhas disponíveis</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c.id} href={`/catalogo?categoria=${c.slug}`} className="inline-flex min-h-11 items-center rounded-lg bg-cream-dark px-4 py-2 text-sm font-bold text-forest hover:bg-forest hover:text-cream">
                {c.name}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/catalogo" className="inline-flex items-center gap-2 rounded-lg bg-coral px-6 py-3 font-bold text-white hover:bg-[#d14e30]">
              Ver catálogo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contato" className="rounded-lg border-2 border-forest px-6 py-3 font-bold text-forest hover:bg-forest hover:text-cream">
              Falar com a Sardemix
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
