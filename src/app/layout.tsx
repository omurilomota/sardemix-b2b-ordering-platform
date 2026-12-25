import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import { OrderProvider } from "@/components/OrderProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const sans = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Sardemix Distribuidora — Sorvetes e Gelados Comestíveis | Junqueirópolis/SP",
  description: "Catálogo comercial da Sardemix Distribuidora: sorvetes em pote, picolés, palitos, massas e açaí para revenda. Monte seu pedido e envie pelo WhatsApp.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={sans.variable}>
      <body className="antialiased">
        <OrderProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </OrderProvider>
      </body>
    </html>
  );
}
