// Conteúdo DEMONSTRATIVO — identificado em toda a interface.
// A Sardemix não possui catálogo público verificado (sabores, apresentações,
// preços e WhatsApp). Estes dados servem apenas para demonstrar a estrutura
// e devem ser substituídos pelos dados comerciais reais no painel /admin.

export type Availability = "disponivel" | "sob_consulta" | "indisponivel";

export interface VariantData {
  id: number;
  flavor: string;
  presentation: string;
  weightVolume: string | null;
  unit: string;
  qtyPerBox: number | null;
  minQty: number;
  packMultiple: number;
  priceMode: "consulta" | "fixo";
  priceCents: number | null;
  availability: Availability;
  sku: string | null;
}

export interface ProductData {
  id: number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  featured: boolean;
  category: { id: number; name: string; slug: string };
  variants: VariantData[];
}

export interface CategoryData {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export const DEMO_CATEGORIES: CategoryData[] = [
  { id: 1, name: "Sorvetes em Pote", slug: "sorvetes-em-pote", description: "Potes para revenda em mercados e sorveterias." },
  { id: 2, name: "Picolés", slug: "picoles", description: "Picolés de leite e de fruta em caixas comerciais." },
  { id: 3, name: "Palitos & Gelados", slug: "palitos-gelados", description: "Palitos recheados e gelados especiais." },
  { id: 4, name: "Massas para Revenda", slug: "massas-revenda", description: "Baldes de massa para sorveterias e lanchonetes." },
  { id: 5, name: "Açaí & Sobremesas", slug: "acai-sobremesas", description: "Açaí congelado e sobremesas prontas." },
];

const v = (
  id: number,
  flavor: string,
  presentation: string,
  weightVolume: string | null,
  unit: string,
  qtyPerBox: number | null,
  minQty: number,
  packMultiple: number,
  availability: Availability = "disponivel",
): VariantData => ({
  id, flavor, presentation, weightVolume, unit, qtyPerBox, minQty, packMultiple,
  priceMode: "consulta", priceCents: null, availability, sku: null,
});

export const DEMO_PRODUCTS: ProductData[] = [
  {
    id: 1, name: "Sorvete em Pote Familiar", slug: "sorvete-pote-familiar",
    description: "Pote familiar para revenda em mercados, padarias e sorveterias. Linha demonstrativa — sabores e apresentações a confirmar com a Sardemix.",
    imageUrl: "/fotos/pote-familiar.webp", featured: true,
    category: DEMO_CATEGORIES[0],
    variants: [
      v(1, "Creme", "Pote 1,5 L", "1,5 L", "pote", 6, 6, 6),
      v(2, "Chocolate", "Pote 1,5 L", "1,5 L", "pote", 6, 6, 6),
      v(3, "Morango", "Pote 1,5 L", "1,5 L", "pote", 6, 6, 6),
      v(4, "Coco", "Pote 1,5 L", "1,5 L", "pote", 6, 6, 6, "sob_consulta"),
    ],
  },
  {
    id: 2, name: "Sorvete em Pote Premium", slug: "sorvete-pote-premium",
    description: "Linha premium em pote maior, para pontos de venda com maior giro. Conteúdo demonstrativo.",
    imageUrl: "/fotos/pote-premium.webp", featured: true,
    category: DEMO_CATEGORIES[0],
    variants: [
      v(5, "Pistache", "Pote 2 L", "2 L", "pote", 4, 4, 4),
      v(6, "Doce de Leite", "Pote 2 L", "2 L", "pote", 4, 4, 4),
      v(7, "Cookies & Cream", "Pote 2 L", "2 L", "pote", 4, 4, 4),
      v(8, "Manga", "Pote 2 L", "2 L", "pote", 4, 4, 4, "sob_consulta"),
    ],
  },
  {
    id: 3, name: "Picolé de Leite", slug: "picole-de-leite",
    description: "Picolés cremosos de leite em caixa comercial. Conteúdo demonstrativo.",
    imageUrl: "/fotos/picole-leite.webp", featured: true,
    category: DEMO_CATEGORIES[1],
    variants: [
      v(9, "Leite Condensado", "Caixa c/ 50 un", "90 g/un", "caixa", 50, 1, 1),
      v(10, "Chocolate", "Caixa c/ 50 un", "90 g/un", "caixa", 50, 1, 1),
      v(11, "Coco", "Caixa c/ 50 un", "90 g/un", "caixa", 50, 1, 1),
      v(12, "Morango", "Caixa c/ 50 un", "90 g/un", "caixa", 50, 1, 1),
    ],
  },
  {
    id: 4, name: "Picolé de Fruta", slug: "picole-de-fruta",
    description: "Picolés refrescantes de fruta, ideais para pontos de rua e conveniência. Conteúdo demonstrativo.",
    imageUrl: "/fotos/picole-fruta.webp", featured: false,
    category: DEMO_CATEGORIES[1],
    variants: [
      v(13, "Abacaxi", "Caixa c/ 50 un", "80 g/un", "caixa", 50, 1, 1),
      v(14, "Maracujá", "Caixa c/ 50 un", "80 g/un", "caixa", 50, 1, 1),
      v(15, "Limão", "Caixa c/ 50 un", "80 g/un", "caixa", 50, 1, 1),
      v(16, "Uva", "Caixa c/ 50 un", "80 g/un", "caixa", 50, 1, 1),
    ],
  },
  {
    id: 5, name: "Palito Recheado", slug: "palito-recheado",
    description: "Palitos com cobertura e recheio para revenda premium. Conteúdo demonstrativo.",
    imageUrl: "/fotos/palito-recheado.webp", featured: true,
    category: DEMO_CATEGORIES[2],
    variants: [
      v(17, "Chocolate c/ Amendoim", "Caixa c/ 30 un", "110 g/un", "caixa", 30, 1, 1),
      v(18, "Morango c/ Chocolate", "Caixa c/ 30 un", "110 g/un", "caixa", 30, 1, 1),
      v(19, "Doce de Leite", "Caixa c/ 30 un", "110 g/un", "caixa", 30, 1, 1),
    ],
  },
  {
    id: 6, name: "Massa em Balde para Revenda", slug: "massa-balde-revenda",
    description: "Baldes de massa para sorveterias, lanchonetes e buffets. Conteúdo demonstrativo.",
    imageUrl: "/fotos/massa-balde.webp", featured: false,
    category: DEMO_CATEGORIES[3],
    variants: [
      v(20, "Creme", "Balde 10 L", "10 L", "balde", null, 1, 1),
      v(21, "Chocolate", "Balde 10 L", "10 L", "balde", null, 1, 1),
      v(22, "Morango", "Balde 10 L", "10 L", "balde", null, 1, 1),
      v(23, "Flocos", "Balde 10 L", "10 L", "balde", null, 1, 1),
    ],
  },
  {
    id: 7, name: "Açaí Congelado", slug: "acai-congelado",
    description: "Açaí congelado para revenda em açaíterias e lanchonetes. Conteúdo demonstrativo.",
    imageUrl: "/fotos/acai.webp", featured: true,
    category: DEMO_CATEGORIES[4],
    variants: [
      v(24, "Açaí Puro", "Balde 5 L", "5 L", "balde", null, 1, 1),
      v(25, "Açaí c/ Morango", "Balde 5 L", "5 L", "balde", null, 1, 1),
      v(26, "Açaí c/ Leite Ninho", "Balde 5 L", "5 L", "balde", null, 1, 1),
    ],
  },
  {
    id: 8, name: "Sobremesa Congelada", slug: "sobremesa-congelada",
    description: "Sobremesas congeladas prontas para revenda. Conteúdo demonstrativo.",
    imageUrl: "/fotos/sobremesa.webp", featured: false,
    category: DEMO_CATEGORIES[4],
    variants: [
      v(27, "Pudim de Leite", "Unidade 900 g", "900 g", "un", 12, 12, 12),
      v(28, "Mousse de Maracujá", "Unidade 900 g", "900 g", "un", 12, 12, 12),
    ],
  },
];

export const COMPANY = {
  name: "Sardemix Distribuidora",
  legalName: "Sardemix Distribuidora e B Sardelari Ltda",
  cnpj: "07.873.765/0001-85",
  address: "Avenida Paulista, 1051 — Centro, Junqueirópolis/SP",
  activity: "Fabricação de sorvetes e outros gelados comestíveis",
  city: "Junqueirópolis/SP",
};

export function formatPrice(cents: number | null, mode: string): string {
  if (mode === "fixo" && cents != null) {
    return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
  return "Preço sob consulta";
}

export function availabilityLabel(a: Availability): string {
  if (a === "disponivel") return "Disponível";
  if (a === "sob_consulta") return "Sob consulta";
  return "Indisponível";
}
