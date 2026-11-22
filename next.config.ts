import type { NextConfig } from "next";

// Versión estática para abrir con doble clic, sin servidor:
// NEXT_PUBLIC_STATIC_EXPORT=1 pnpm build  →  carpeta out/
const isStatic = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // Oculta el círculo con la "N" que Next pone en la esquina mientras
  // desarrollas. Los errores de compilación se siguen mostrando igual.
  devIndicators: false,
  ...(isStatic && { output: "export", assetPrefix: "./" }),
};

export default nextConfig;
