const nextCoreWebVitals = require("eslint-config-next/core-web-vitals");
const prettierConfig = require("eslint-config-prettier");
const simpleImportSort = require("eslint-plugin-simple-import-sort");
const noRelativeImportPaths = require("eslint-plugin-no-relative-import-paths");

const appDirectories = [
  "apps/command-center",
  "apps/laundromat",
  "apps/paws",
  "apps/portfolio",
];

module.exports = [
  ...nextCoreWebVitals,
  prettierConfig,
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/.out/**",
      "**/out/**",
      "**/next-env.d.ts",
      "apps/portfolio/components/ui/**",
      "**/content/**",
      "**/public/**",
      "**/.velite/**",
      "tools/**",
    ],
  },
  {
    settings: { next: { rootDir: appDirectories } },
    plugins: {
      "simple-import-sort": simpleImportSort,
      "no-relative-import-paths": noRelativeImportPaths,
    },
    rules: {
      "@next/next/no-img-element": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/use-memo": "off",
      "react-hooks/immutability": "off",
      "react-hooks/static-components": "off",
      "no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],
      "simple-import-sort/imports": [
        "error",
        {
          groups: [
            ["server-only"],
            ["^react", "^@?\\w"],
            ["^(@|components)(/.*|$)"],
            ["^\\u0000"],
            ["^\\.\\.(?!/?$)", "^\\.\\./?$"],
            ["^\\./(?=.*/)(?!/?$)", "^\\.(?!/?$)", "^\\./?$"],
            ["^.+\\.?(css)$"],
          ],
        },
      ],
      "simple-import-sort/exports": "error",
    },
  },
  ...appDirectories.map((rootDir) => ({
    files: [`${rootDir}/**/*.{js,jsx,ts,tsx,mjs,cjs}`],
    rules: {
      "no-relative-import-paths/no-relative-import-paths": [
        "warn",
        { allowSameFolder: true, prefix: "@", rootDir },
      ],
    },
  })),
];
