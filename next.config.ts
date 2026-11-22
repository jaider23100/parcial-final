import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Oculta el círculo con la "N" que Next pone en la esquina mientras
  // desarrollas. Los errores de compilación se siguen mostrando igual.
  devIndicators: false,
};

export default nextConfig;
