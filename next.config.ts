import type { NextConfig } from "next";
const config: NextConfig = {
  outputFileTracingIncludes: {
    "/api/data/*": ["./data/private/**/*.csv"],
    "/api/design-assets": ["./public/data/Diseño e infraestructura/**/*"],
  },
  trailingSlash: true,
  images: { unoptimized: true },
};
export default config;
