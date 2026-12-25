"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Heart, ShoppingBasket, Package, Scale, Box, Tag } from "lucide-react";
import type { ProductData } from "@/lib/catalog-data";
import { formatPrice, availabilityLabel } from "@/lib/catalog-data";
import { useOrder } from "@/components/OrderProvider";
import { QtySelector } from "@/components/QtySelector";
import { itemFromVariant } from "@/lib/order";

export function ProductDetailClient({ product }: { product: ProductData }) {
  const { addItem, toggleFavorite, isFavorite } = useOrder();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? 0);
  const [qty, setQty] = useState(product.variants[0]?.minQty ?? 1);
  const [added, setAdded] = useState(false);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const fav = isFavorite(product.id);

  function selectVariant(id: number) {
    const v = product.variants.find((x) => x.id === id);
    setVariantId(id);
    if (v) setQty(v.minQty);
    setAdded(false);
  }

  function handleAdd() {
    if (!variant) return;
    addItem(itemFromVariant(product.id, product.name, variant, qty));
    setAdded(true);
  }

  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-cream-dark shadow-sm">
        <Image src={product.imageUrl} alt={`Foto ilustrativa de ${product.name}`} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
        <span className="absolute bottom-4 left-4 rounded-lg bg-forest/85 px-3 py-1.5 text-xs font-semibold text-cream">Foto ilustrativa</span>
        <button
          onClick={() => toggleFavorite(product.id)}
          aria-pressed={fav}
          aria-label={fav ? "Remover dos favoritos" : "Salvar nos favoritos"}
          className={`absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-lg shadow ${fav ? "bg-coral text-white" : "bg-white/90 text-forest"}`}
        >
          <Heart className={`h-5 w-5 ${fav ? "fill-current" : ""}`} />
        </button>
      </div>

      <div>
        <span className="rounded-lg bg-mint/60 px-3 py-1 text-xs font-bold text-forest">{product.category.name}</span>
        <h1 className="mt-3 text-3xl font-bold text-forest sm:text-4xl">{product.name}</h1>
        <p className="mt-3 leading-relaxed text-forest/70">{product.description}</p>

        <div className="mt-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-forest/60">Selecione o sabor</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Sabores">
            {product.variants.map((v) => (
              <button
                key={v.id}
                role="radio"
                aria-checked={v.id === variantId}
                onClick={() => selectVariant(v.id)}
                className={`rounded-lg border-2 p-4 text-left transition ${v.id === variantId ? "border-forest bg-forest text-cream" : "border-forest/15 bg-white text-forest hover:border-forest/40"}`}
              >
                <span className="flex items-center justify-between gap-2 font-bold">
                  {v.flavor}
                  {v.id === variantId && <Check className="h-4 w-4 text-mango" />}
                </span>
                <span className={`mt-1 block text-xs ${v.id === variantId ? "text-cream/70" : "text-forest/55"}`}>
                  {v.presentation} · {availabilityLabel(v.availability)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {variant && (
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div className="rounded-lg bg-white p-3.5 border border-forest/10">
              <dt className="flex items-center gap-1 text-xs font-semibold text-forest/50"><Scale className="h-3.5 w-3.5" /> Peso/Volume</dt>
              <dd className="mt-1 font-bold text-forest">{variant.weightVolume ?? "—"}</dd>
            </div>
            <div className="rounded-lg bg-white p-3.5 border border-forest/10">
              <dt className="flex items-center gap-1 text-xs font-semibold text-forest/50"><Package className="h-3.5 w-3.5" /> Unidade</dt>
              <dd className="mt-1 font-bold text-forest">{variant.unit}</dd>
            </div>
            <div className="rounded-lg bg-white p-3.5 border border-forest/10">
              <dt className="flex items-center gap-1 text-xs font-semibold text-forest/50"><Box className="h-3.5 w-3.5" /> Qtd. por caixa</dt>
              <dd className="mt-1 font-bold text-forest">{variant.qtyPerBox ?? "—"}</dd>
            </div>
            <div className="rounded-lg bg-white p-3.5 border border-forest/10">
              <dt className="flex items-center gap-1 text-xs font-semibold text-forest/50"><Tag className="h-3.5 w-3.5" /> Preço</dt>
              <dd className="mt-1 font-bold text-forest">{formatPrice(variant.priceCents, variant.priceMode)}</dd>
            </div>
          </dl>
        )}

        {variant && variant.availability !== "indisponivel" ? (
          <div className="mt-7 flex flex-wrap items-end gap-4">
            <QtySelector qty={qty} minQty={variant.minQty} packMultiple={variant.packMultiple} unit={variant.unit} onChange={setQty} />
            <button
              onClick={handleAdd}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-coral px-6 py-3.5 font-bold text-white transition hover:bg-[#d14e30] sm:flex-none"
            >
              <ShoppingBasket className="h-4 w-4" /> Adicionar ao pedido
            </button>
          </div>
        ) : (
          <p className="mt-7 rounded-lg bg-mango/15 p-4 text-sm font-semibold text-forest">
            Este sabor está indisponível no momento. Consulte a Sardemix pelo WhatsApp.
          </p>
        )}

        {added && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-mint/50 p-4 text-sm font-semibold text-forest" role="status">
            <Check className="h-4 w-4" /> Adicionado!{" "}
            <Link href="/pedido" className="underline">Revisar pedido</Link>
          </p>
        )}

        <p className="mt-6 text-xs leading-relaxed text-forest/50">
          Preços e condições são confirmados pela equipe comercial no WhatsApp. Sem cobrança online.
        </p>
      </div>
    </div>
  );
}
