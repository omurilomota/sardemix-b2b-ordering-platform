import Link from "next/link";
import { Snowflake, MapPin, FileText } from "lucide-react";
import { COMPANY } from "@/lib/catalog-data";

export function Footer() {
  return (
    <footer className="mt-20 bg-forest-deep text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-cream/10 text-mango">
              <Snowflake className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold">SARDEMIX</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">
            Fabricação de sorvetes e outros gelados comestíveis para revenda em mercados,
            sorveterias e estabelecimentos comerciais.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-mango/15 px-3 py-1 text-xs font-semibold text-mango">
            Catálogo demonstrativo — dados comerciais a confirmar
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-mango">Navegação</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream/80">
            <li><Link className="hover:text-mango" href="/catalogo">Catálogo completo</Link></li>
            <li><Link className="hover:text-mango" href="/pedido">Meu pedido</Link></li>
            <li><Link className="hover:text-mango" href="/revenda">Seja um revendedor</Link></li>
            <li><Link className="hover:text-mango" href="/contato">Contato</Link></li>
            <li><Link className="hover:text-mango" href="/admin">Área da empresa</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wide text-mango">Empresa</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mango" /> {COMPANY.address}</li>
            <li className="flex gap-2"><FileText className="mt-0.5 h-4 w-4 shrink-0 text-mango" /> CNPJ {COMPANY.cnpj}</li>
            <li>{COMPANY.legalName}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} {COMPANY.name} — Junqueirópolis/SP. Fotos ilustrativas.
      </div>
    </footer>
  );
}
