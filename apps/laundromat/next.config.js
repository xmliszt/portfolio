const isDevelopment = process.env.NODE_ENV === "development";

const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: isDevelopment,
  runtimeCaching: [
    {
      urlPattern: /\/(laundromat\/)?(?:themes|version|weather(?:\/places)?)(\?|$)/,
      handler: "NetworkOnly",
    },
    ...require("next-pwa/cache"),
  ],
});

module.exports = withPWA({
  reactStrictMode: true,
  transpilePackages: ["@portfolio/instant-camera", "@portfolio/shared"],
  env: {
    LAUNDROMAT_BUILD_ID: process.env.VERCEL_GIT_COMMIT_SHA || "development",
  },
  pageExtensions: isDevelopment
    ? ["tsx", "ts", "jsx", "js", "dev.tsx"]
    : ["tsx", "ts", "jsx", "js"],
  images: {
    remotePatterns: [
      new URL("https://covers.openlibrary.org/b/id/**"),
      { protocol: "https", hostname: "books.google.com", pathname: "/books/content" },
    ],
  },
  webpack(config, { dev, isServer }) {
    if (dev || isServer) return config;
    const getEntries = config.entry;
    config.entry = async () => {
      const entries = await getEntries();
      entries["main-app"].unshift(require.resolve("next-pwa/register.js"));
      return entries;
    };
    return config;
  },
  outputFileTracingIncludes: {
    "/laundromat/share-image/[[]file[]]": ["./public/laundromat/share-image-plate.png"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-XSS-Protection", value: "1; mode=block" }],
      },
    ];
  },
});
