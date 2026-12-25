"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import type { CategoryData, ProductData } from "@/lib/catalog-data";
import { ProductCard } from "@/components/ProductCard";

export function CatalogClient({
  categories, products, initialCategory,
}: {
  categories: CategoryData[];
  products: ProductData[];
  initialCategory: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [availability, setAvailability] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category && p.category.slug !== category) return false;
      if (availability && !p.variants.some((v) => v.availability === availability)) return false;
      if (q) {
        const hay = `${p.name} ${p.category.name} ${p.variants.map((v) => `${v.flavor} ${v.presentation}`).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, query, category, availability]);

  return (
    <div className="pb-4">
      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_auto_auto]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Buscar produto ou sabor…"
            className="w-full rounded-lg border border-forest/20 bg-white py-3 pl-11 pr-4 text-sm font-medium outline-none focus:border-forest"
            aria-label="Buscar produtos"
          />
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-forest/20 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-forest"
          aria-label="Filtrar por categoria"
        >
          <option value="">Todas as categorias</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          className="rounded-lg border border-forest/20 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-forest"
          aria-label="Filtrar por disponibilidade"
        >
          <option value="">Qualquer disponibilidade</option>
          <option value="disponivel">Disponível</option>
          <option value="sob_consulta">Sob consulta</option>
        </select>
      </div>

      <p className="mt-5 text-sm text-forest/60" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "produto encontrado" : "produtos encontrados"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 grid place-items-center rounded-xl border border-dashed border-forest/25 bg-white/60 px-6 py-16 text-center">
          <SearchX className="h-10 w-10 text-forest/30" />
          <h2 className="mt-4 text-xl font-bold text-forest">Nenhum produto encontrado</h2>
          <p className="mt-2 max-w-sm text-sm text-forest/60">
            Tente outro termo ou limpe os filtros. Se procura um sabor específico, fale com a
            Sardemix pelo WhatsApp.
          </p>
          <button
            onClick={() => { setQuery(""); setCategory(""); setAvailability(""); }}
            className="mt-5 min-h-11 rounded-lg bg-forest px-5 py-2.5 text-sm font-bold text-cream"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, index) => <ProductCard key={p.id} product={p} priority={index < 2} />)}
        </div>
      )}
    </div>
  );
}
