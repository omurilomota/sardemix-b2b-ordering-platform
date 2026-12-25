import Link from "next/link";
import { Store, PackageCheck, MessageCircle, Truck, BadgePercent, ArrowRight } from "lucide-react";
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
        <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight text-forest sm:text-5xl">
          Revenda sorvetes e gelados com fornecimento direto da fábrica.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-forest/70">
          A Sardemix atende mercados, sorveterias, lanchonetes, padarias e pontos de conveniência.
          Conheça as linhas, monte um pedido de teste e solicite atendimento comercial.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: PackageCheck, title: "Compra recorrente facilitada", text: "Catálogo visual com sabores e apresentações para repetir pedidos com rapidez." },
            { icon: BadgePercent, title: "Condições sob consulta", text: "Preços e condições comerciais definidos pela equipe, conforme o perfil do ponto de venda." },
            { icon: Truck, title: "Logística configurável", text: "Regiões atendidas e condições de entrega informadas pela empresa, sem presunções." },
            { icon: MessageCircle, title: "Pedido pelo WhatsApp", text: "Resumo automático do pedido, sem cadastro obrigatório e sem cobrança online." },
          ].map((c) => (
            <div key={c.title} className="rounded-xl border border-forest/10 bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-mint/50 text-forest"><c.icon className="h-5 w-5" /></span>
              <h2 className="mt-4 text-lg font-bold text-forest">{c.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-forest/65">{c.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-forest/10 bg-white p-8">
          <h2 className="text-2xl font-bold text-forest">Linhas atendidas (demonstrativo)</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c.id} href={`/catalogo?categoria=${c.slug}`} className="inline-flex min-h-11 items-center rounded-lg bg-cream-dark px-4 py-2 text-sm font-bold text-forest hover:bg-forest hover:text-cream">
                {c.name}
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-forest/60">
            As linhas, sabores e apresentações acima são demonstrativos. O catálogo real será
            cadastrado pela Sardemix no painel da empresa.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/catalogo" className="inline-flex items-center gap-2 rounded-lg bg-coral px-6 py-3 font-bold text-white hover:bg-[#d14e30]">
              Explorar catálogo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contato" className="rounded-lg border-2 border-forest px-6 py-3 font-bold text-forest hover:bg-forest hover:text-cream">
              Solicitar atendimento
            </Link>
          </div>
        </div>

        <div className="mt-10 rounded-xl bg-forest p-8 text-cream sm:p-10">
          <h2 className="text-2xl font-bold">Próximos passos para revender</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              "Monte um pedido de exemplo no catálogo e envie pelo WhatsApp.",
              "A equipe confirma disponibilidade, preços e condições de fornecimento.",
              "Defina a rotina de recompra e mantenha seu ponto sempre abastecido.",
            ].map((t, i) => (
              <li key={t} className="rounded-lg bg-cream/10 p-5 text-sm leading-relaxed">
                <span className="text-2xl font-bold text-mango">{i + 1}</span>
                <p className="mt-2">{t}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
