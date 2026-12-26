import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static files only, so one build works as a download and on any static host.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // The sandboxed runner has no origin, so it can only read its files if they allow that.
  // Only the dev server needs this here: the launcher and static hosts set it themselves.
  ...(process.env.NODE_ENV === "development" && {
    headers: async () => [{ source: "/runner/:path*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }],
  }),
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
