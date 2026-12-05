import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  serverExternalPackages: ["pdf-parse", "pdfjs-dist"],
  // pdfjs-dist (used by pdf-parse) needs @napi-rs/canvas's native binary at runtime for
  // DOMMatrix/Path2D/ImageData. Because it's required dynamically, Vercel's output file
  // tracing misses it and the function crashes with "DOMMatrix is not defined" unless we
  // force-include it here.
  outputFileTracingIncludes: {
    "/api/upload": ["./node_modules/@napi-rs/canvas-linux-x64-gnu/**", "./node_modules/@napi-rs/canvas/**"],
    "/api/stock-upload": ["./node_modules/@napi-rs/canvas-linux-x64-gnu/**", "./node_modules/@napi-rs/canvas/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
