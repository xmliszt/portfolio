const withPwa = require("next-pwa")({
  dest: "public",
  register: false,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  cacheStartUrl: false,
  dynamicStartUrl: false,
  runtimeCaching: [],
});

module.exports = withPwa({
  reactStrictMode: true,
  transpilePackages: ["@portfolio/shared"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/", destination: "/cc" },
      { source: "/robots.txt", destination: "/cc/robots.txt" },
      {
        source:
          "/:asset(favicon\\.ico|manifest\\.webmanifest|icon\\.svg|icon-(?:16|32|192|512)\\.png|apple-touch-icon\\.png|og-image\\.png|logo\\.svg|logo-512\\.png)",
        destination: "/cc/:asset",
      },
      {
        source: "/:path((?!cc(?:/|$)|api(?:/|$)|_next(?:/|$)|.*\\..*).+)",
        destination: "/cc/:path",
      },
    ];
  },
});
