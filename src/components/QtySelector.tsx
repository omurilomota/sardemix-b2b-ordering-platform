"use client";

import { Minus, Plus } from "lucide-react";
import { adjustQty, validateQty } from "@/lib/order";

interface Props {
  qty: number;
  minQty: number;
  packMultiple: number;
  unit: string;
  onChange: (qty: number) => void;
}

export function QtySelector({ qty, minQty, packMultiple, unit, onChange }: Props) {
  const error = validateQty(qty, minQty, packMultiple);
  return (
    <div>
      <div className="inline-flex items-center rounded-lg border border-forest/20 bg-white">
        <button
          type="button"
          onClick={() => onChange(adjustQty(qty, minQty, packMultiple, -packMultiple || -1))}
          className="grid h-10 w-10 place-items-center rounded-lg text-forest disabled:opacity-30"
          disabled={qty <= minQty}
          aria-label="Diminuir quantidade"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="min-w-16 text-center text-sm font-bold text-forest" aria-live="polite">
          {qty} <span className="font-medium text-forest/50">{unit}</span>
        </span>
        <button
          type="button"
          onClick={() => onChange(adjustQty(qty, minQty, packMultiple, packMultiple || 1))}
          className="grid h-10 w-10 place-items-center rounded-lg text-forest"
          aria-label="Aumentar quantidade"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1.5 text-xs text-forest/60">
        Mín. {minQty} {unit}
        {packMultiple > 1 ? ` · múltiplos de ${packMultiple}` : ""}
      </p>
      {error && <p className="mt-1 text-xs font-semibold text-coral" role="alert">{error}</p>}
    </div>
  );
}
