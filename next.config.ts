import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fotos enviadas ao Neon Object Storage têm host por branch; servir direto evita
  // precisar liberar domínios diferentes para cada branch.
  images: { unoptimized: true },
};

export default nextConfig;
