import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Snowflake, Store, MessageCircle, PackageCheck, MapPin, FileText } from "lucide-react";
import { getCatalog } from "@/lib/db-helpers";
import { COMPANY } from "@/lib/catalog-data";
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
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-lg bg-forest px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-mango">
              <Snowflake className="h-3.5 w-3.5" /> Fabricante · Junqueirópolis/SP
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight text-forest sm:text-5xl lg:text-6xl">
              Sorvetes e gelados para <span className="text-coral">revender</span> com qualidade.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-forest/70">
              A Sardemix Distribuidora fabrica sorvetes e outros gelados comestíveis para mercados,
              sorveterias e estabelecimentos comerciais. Explore o catálogo, monte seu pedido e
              envie pelo WhatsApp — simples assim.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="inline-flex items-center gap-2 rounded-lg bg-coral px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-[#d14e30]">
                Ver catálogo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/revenda" className="inline-flex items-center gap-2 rounded-lg border-2 border-forest px-6 py-3.5 font-bold text-forest transition hover:bg-forest hover:text-cream">
                <Store className="h-4 w-4" /> Seja um revendedor
              </Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg border border-forest/10 bg-white p-4">
                <dt className="font-bold text-forest">Atividade</dt>
                <dd className="mt-1 text-forest/60">{COMPANY.activity}</dd>
              </div>
              <div className="rounded-lg border border-forest/10 bg-white p-4">
                <dt className="font-bold text-forest">Localização</dt>
                <dd className="mt-1 flex items-start gap-1 text-forest/60"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {COMPANY.address}</dd>
              </div>
            </dl>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl shadow-sm">
            <Image src="/fotos/hero.webp" alt="Freezer com sorvetes e gelados Sardemix" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            <span className="absolute bottom-4 left-4 rounded-lg bg-forest/85 px-3 py-1.5 text-xs font-semibold text-cream">
              Foto ilustrativa
            </span>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <h2 className="text-2xl font-bold text-forest sm:text-3xl">Como funciona o pedido</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { icon: PackageCheck, title: "1. Descubra e selecione", text: "Navegue pelo catálogo, escolha sabores, apresentações e quantidades respeitando os mínimos de cada item." },
            { icon: Store, title: "2. Informe seus dados", text: "Nome, empresa, cidade e observações — sem cadastro obrigatório e sem pagamento online." },
            { icon: MessageCircle, title: "3. Envie pelo WhatsApp", text: "O resumo do pedido é gerado automaticamente e aberto no WhatsApp da Sardemix para confirmação comercial." },
          ].map((s) => (
            <div key={s.title} className="rounded-xl border border-forest/10 bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-mint/50 text-forest"><s.icon className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-bold text-forest">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-forest/65">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold text-forest sm:text-3xl">Categorias</h2>
          <Link href="/catalogo" className="inline-flex items-center gap-1 text-sm font-bold text-coral hover:underline">Ver tudo <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="no-scrollbar mt-6 flex gap-3 overflow-x-auto pb-2">
          {categories.map((c) => (
            <Link key={c.id} href={`/catalogo?categoria=${c.slug}`} className="shrink-0 rounded-lg border border-forest/15 bg-white px-5 py-3 text-sm font-bold text-forest transition hover:border-forest hover:bg-forest hover:text-cream">
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-forest sm:text-3xl">Produtos em destaque</h2>
            <p className="mt-1 text-sm text-forest/60">Linha demonstrativa — sabores e apresentações a confirmar.</p>
          </div>
          <Link href="/catalogo" className="inline-flex items-center gap-1 text-sm font-bold text-coral hover:underline">Catálogo completo <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, index) => <ProductCard key={p.id} product={p} priority={index < 2} />)}
        </div>
      </section>

      {/* REVENDA CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="grid gap-8 rounded-xl bg-forest p-8 text-cream sm:p-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold leading-tight">Tem um comércio e quer revender?</h2>
            <p className="mt-4 leading-relaxed text-cream/75">
              Atendemos mercados, sorveterias, lanchonetes e pontos de conveniência. Solicite
              atendimento comercial para conhecer condições de fornecimento, regiões atendidas
              e disponibilidade — tudo configurável e sem compromisso.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/revenda" className="rounded-lg bg-mango px-6 py-3 font-bold text-forest-deep transition hover:bg-[#ffb93d]">Solicitar atendimento</Link>
              <Link href="/contato" className="rounded-lg border border-cream/40 px-6 py-3 font-bold transition hover:bg-cream/10">Falar com a Sardemix</Link>
            </div>
          </div>
          <ul className="space-y-4 self-center text-sm">
            {[
              "Catálogo pensado para compra recorrente",
              "Pedido montado em minutos, direto no WhatsApp",
              "Mínimos e múltiplos de embalagem respeitados",
              "Sem cobrança online — confirmação comercial pela equipe",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-mango" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* EMPRESA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="rounded-xl border border-forest/10 bg-white p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-forest">Sobre a Sardemix</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-forest/70">
            {COMPANY.legalName} (CNPJ {COMPANY.cnpj}) é uma fabricante de sorvetes e outros
            gelados comestíveis sediada em Junqueirópolis/SP. Esta plataforma foi criada para
            facilitar o relacionamento comercial com compradores e revendedores: consulta visual
            de produtos, montagem de pedidos e encaminhamento pelo WhatsApp.
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-forest/60">
            <FileText className="h-4 w-4" /> Informações de entrega, regiões atendidas e condições
            de fornecimento são configuradas pela empresa e exibidas no catálogo e no contato.
          </p>
        </div>
      </section>
    </div>
  );
}
