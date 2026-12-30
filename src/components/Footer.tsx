import Link from "next/link";
import { Snowflake, MapPin } from "lucide-react";
import { COMPANY } from "@/lib/catalog-data";

export function Footer() {
  return (
    <footer className="mt-20 bg-forest-deep text-cream">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-cream/10 text-mango">
              <Snowflake className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold">SARDEMIX</span>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-sm text-cream/70"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mango" /> {COMPANY.address}</p>
        </div>
        <div className="flex flex-wrap items-start gap-x-6 gap-y-2 text-sm text-cream/80 md:justify-end">
          <Link className="hover:text-mango" href="/catalogo">Catálogo</Link>
          <Link className="hover:text-mango" href="/pedido">Meu pedido</Link>
          <Link className="hover:text-mango" href="/revenda">Revenda</Link>
          <Link className="hover:text-mango" href="/contato">Contato</Link>
          <Link className="hover:text-mango" href="/admin">Área da empresa</Link>
        </div>
      </div>
      <div className="border-t border-cream/10 py-4 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} {COMPANY.name} · CNPJ {COMPANY.cnpj}
      </div>
    </footer>
  );
}
