"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Heart, Check } from "lucide-react";
import type { ProductData } from "@/lib/catalog-data";
import { formatPrice, availabilityLabel } from "@/lib/catalog-data";
import { useOrder } from "./OrderProvider";
import { itemFromVariant } from "@/lib/order";

export function ProductCard({ product, priority = false }: { product: ProductData; priority?: boolean }) {
  const { addItem, toggleFavorite, isFavorite } = useOrder();
  const first = product.variants[0];
  const fav = isFavorite(product.id);
  const [added, setAdded] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-forest/10 bg-white shadow-sm transition hover:border-forest/30">
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-dark">
        <Link href={`/produto/${product.slug}`} aria-label={`Ver ${product.name}`}>
          <Image
            src={product.imageUrl}
            alt={`Foto ilustrativa de ${product.name}`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </Link>
        <button
          onClick={() => toggleFavorite(product.id)}
          aria-label={fav ? "Remover dos favoritos" : "Salvar nos favoritos"}
          aria-pressed={fav}
          className={`absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-lg shadow ${fav ? "bg-coral text-white" : "bg-white/90 text-forest"}`}
        >
          <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} />
        </button>
        <span className="absolute left-3 top-3 rounded-lg bg-forest/85 px-2.5 py-1 text-[11px] font-bold text-cream">
          {product.category.name}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug text-forest">
          <Link href={`/produto/${product.slug}`} className="hover:underline">{product.name}</Link>
        </h3>
        <p className="mt-1 text-sm text-forest/60">
          {product.variants.length} {product.variants.length === 1 ? "sabor" : "sabores"}
          {first ? ` · ${first.presentation}` : ""}
        </p>
        <p className="text-xs text-forest/60">
          {first ? `Adição rápida: ${first.flavor}, ${first.minQty} ${first.unit}` : ""}
        </p>
        <div className="mt-3 flex items-center gap-2 text-xs">
          {first && (
            <span className={`rounded-lg px-2 py-1 font-semibold ${first.availability === "disponivel" ? "bg-mint/60 text-forest" : "bg-mango/20 text-forest"}`}>
              {availabilityLabel(first.availability)}
            </span>
          )}
          <span className="font-semibold text-forest/70">{first ? formatPrice(first.priceCents, first.priceMode) : ""}</span>
        </div>

        <div className="mt-4 flex gap-2 pt-1">
          <Link
            href={`/produto/${product.slug}`}
            className="flex-1 rounded-lg border border-forest/20 px-4 py-2.5 text-center text-sm font-bold text-forest transition hover:bg-forest/5"
          >
            Ver detalhes
          </Link>
          {first && first.availability !== "indisponivel" && (
            <button
              onClick={() => {
                addItem(itemFromVariant(product.id, product.name, first, first.minQty));
                setAdded(true);
                setTimeout(() => setAdded(false), 1500);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-forest px-4 py-2.5 text-sm font-bold text-cream transition hover:bg-forest-deep"
              aria-label={`Adicionar ${product.name} (${first.flavor}) ao pedido`}
            >
              {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span aria-live="polite">{added ? "Adicionado" : "Adicionar"}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
