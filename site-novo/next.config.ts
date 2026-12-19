import type { NextConfig } from "next";

// Site 100% estático: `next build` gera HTML pronto em `out/`, como o site atual (sem servidor).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
