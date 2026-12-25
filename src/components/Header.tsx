"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShoppingBasket, Snowflake } from "lucide-react";
import { useOrder } from "./OrderProvider";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/revenda", label: "Revenda" },
  { href: "/contato", label: "Contato" },
];

export function Header() {
  const { count } = useOrder();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Sardemix — página inicial">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-mango">
            <Snowflake className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block text-xl font-bold tracking-tight text-forest">SARDEMIX</span>
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-forest/60">
              Distribuidora · Junqueirópolis/SP
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-4 py-2 text-sm font-semibold text-forest/80 transition hover:bg-forest/5 hover:text-forest">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/pedido"
            className="relative inline-flex min-h-11 items-center gap-2 rounded-lg bg-coral px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#d14e30]"
            aria-label={`Ver pedido, ${count} itens`}
          >
            <ShoppingBasket className="h-4 w-4" />
            <span className="hidden sm:inline">Meu pedido</span>
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-lg bg-forest px-1 text-[11px] font-bold text-mango">
                {count}
              </span>
            )}
          </Link>
          <button
            className="grid h-11 w-11 place-items-center rounded-lg border border-forest/15 text-forest md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-forest/10 px-4 py-3 md:hidden" aria-label="Menu móvel">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 font-semibold text-forest hover:bg-forest/5">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
