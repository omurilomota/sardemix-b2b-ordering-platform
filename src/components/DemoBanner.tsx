import { Info } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="border-b border-mango/30 bg-mango/15">
      <p className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2.5 text-xs font-medium text-forest sm:px-6 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Catálogo demonstrativo:</strong> a Sardemix ainda não publica sabores, apresentações,
          preços e WhatsApp oficial. Os produtos, fotos e condições abaixo são ilustrativos e serão
          substituídos pelos dados reais da empresa.
        </span>
      </p>
    </div>
  );
}
