/** @type {import('next').NextConfig} */

const appSecurityHeaders = [
  { key: "X-XSS-Protection", value: "1; mode=block" },
];

const path = require("node:path");
const requiresNetwork = require("./worker/requires-network");

const isDevelopment = process.env.NODE_ENV === "development";

const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      urlPattern: requiresNetwork,
      handler: "NetworkOnly",
      options: {
        plugins: [
          {
            requestWillFetch: async ({ request }) =>
              new Request(request, { cache: "no-store" }),
          },
        ],
      },
    },
    ...require("next-pwa/cache"),
  ],
  disable: isDevelopment,
});

const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname, "../.."),
  transpilePackages: ["@portfolio/shared"],
  pageExtensions: isDevelopment
    ? ["tsx", "ts", "jsx", "js", "dev.tsx"]
    : ["tsx", "ts", "jsx", "js"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "covers.openlibrary.org",
        pathname: "/b/id/**",
      },
      {
        protocol: "https",
        hostname: "books.google.com",
        pathname: "/books/content",
      },
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "tvstbbuidvwgelgidaqy.supabase.co",
      },
      {
        protocol: "https",
        hostname: "liyuxuan.dev",
      },
      {
        protocol: "https",
        hostname: "joodle.liyuxuan.dev",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/studio/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
      {
        // Apply these headers to all routes in your application.
        source: "/:path*",
        headers: appSecurityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "laundromat\\.liyuxuan\\.dev" }],
        destination: "https://laundro.cafe/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "paws\\.liyuxuan\\.dev" }],
        destination: "https://paws.garden/:path*",
        permanent: true,
      },
      {
        source: "/laundromat/:path*",
        destination: "https://laundro.cafe/:path*",
        permanent: true,
      },
      {
        source: "/paws/:path*",
        destination: "https://paws.garden/:path*",
        permanent: true,
      },
      {
        source: "/cc/:path*",
        destination: "https://cc.liyuxuan.dev/:path*",
        permanent: true,
      },
      { source: "/", destination: "/about#top", permanent: true },
    ];
  },
  async rewrites() {
    if (process.env.VERCEL_ENV !== "production") return [];

    return [
      {
        source: "/api/tips/webhook",
        has: [
          { type: "header", key: "host", value: "(?:www\\.)?liyuxuan\\.dev" },
        ],
        destination: "https://laundro.cafe/api/tips/webhook",
      },
    ];
  },
  turbopack: {},
  webpack: (config) => {
    config.plugins.push(new VeliteWebpackPlugin());
    return config;
  },
};
class VeliteWebpackPlugin {
  static started = false;
  apply(/** @type {import('webpack').Compiler} */ compiler) {
    // executed three times in nextjs
    // twice for the server (nodejs / edge runtime) and once for the client
    compiler.hooks.beforeCompile.tapPromise("VeliteWebpackPlugin", async () => {
      if (VeliteWebpackPlugin.started) return;
      VeliteWebpackPlugin.started = true;
      const dev = compiler.options.mode === "development";
      const { build } = await import("velite");
      await build({ watch: dev, clean: !dev });
    });
  }
}

module.exports = withPWA(nextConfig);
