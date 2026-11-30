module.exports = {
  reactStrictMode: true,
  transpilePackages: ["@portfolio/instant-camera", "@portfolio/shared"],
  serverExternalPackages: ["@napi-rs/canvas"],
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.paws\\.garden" }],
        destination: "https://paws.garden/:path*",
        permanent: true,
      },
      ...[
        "",
        "/privacy",
        "/terms",
        "/sitemap.xml",
        "/robots.txt",
        "/cards/:version/:code",
      ].map((path) => ({
        source: `/paws${path}`,
        destination: path || "/",
        permanent: true,
      })),
    ];
  },
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/paws/favicon.ico" }];
  },
};
