import { build, version } from "esbuild";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const releases = {
  v1: "26c35858d40972eb4750bb18b6a87c1435706080",
  v2: "72a81bfb71360dc6c6b02e1cb690f9ad4ffa9a89",
  v3: "8b663969d681afa26e535239f1127d3e468f10c3",
  v4: "89c20e34fa1736839c8035ef3585a7ac79c47b78",
  v5: "10f5fbc6bd8ee3f14872bfd2e87063b7ed3d2e8b",
  v6: "ce46349876bd2d310e6ce5e0ba750dd556ab1c7e",
  v7: "61c860d64a34a731e4071017307a3da321772fdf",
};

if (version !== "0.25.12")
  throw new Error("Use esbuild 0.25.12 from the repository lockfile.");
const repo = fileURLToPath(new URL("../../../", import.meta.url));
const destination = new URL(
  "../app/cards/_archive/build/handlers.mjs",
  import.meta.url
);
const check = process.argv.includes("--check");
const temp = mkdtempSync(join(tmpdir(), "paws-cards-"));
const modules = new Map();
const options = {
  absWorkingDir: temp,
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
  external: ["@napi-rs/canvas"],
};

async function archive({ name, commit }) {
  const folder = join(temp, name);
  mkdirSync(folder);
  const root = Number(name.slice(1)) < 5 ? "" : "apps/paws/";
  const route = root ? "app/cards" : "app/paws/cards";
  const files = execFileSync(
    "git",
    ["archive", commit, root + "lib/paws", root + route, "package-lock.json"],
    { cwd: repo, maxBuffer: 16 << 20 }
  );
  execFileSync("tar", ["-x", "-C", folder], { input: files });
  const lock = JSON.parse(
    readFileSync(join(folder, "package-lock.json"), "utf8")
  );
  if (lock.packages["node_modules/@napi-rs/canvas"].version !== "1.0.11")
    throw new Error("Check the native canvas version at " + commit);
  const current = root + route + "/_current/route.ts";
  const entry =
    name +
    "/" +
    (existsSync(join(folder, current))
      ? current
      : root + route + "/[version]/[code]/route.ts");
  const tsconfig = join(folder, root, "tsconfig.json");
  writeFileSync(
    tsconfig,
    JSON.stringify({
      compilerOptions: { baseUrl: ".", paths: { "@/*": ["./*"] } },
    })
  );
  const {
    metafile: { inputs },
    outputFiles,
  } = await build({
    ...options,
    tsconfig,
    entryPoints: [entry],
    metafile: true,
  });
  if (check) writeFileSync(join(temp, name + ".mjs"), outputFiles[0].contents);
  const keys = new Map();
  function pin(path) {
    if (keys.has(path)) return keys.get(path);
    const source = readFileSync(join(temp, path), "utf8");
    const imports = Object.fromEntries(
      inputs[path].imports
        .filter((dep) => !dep.external)
        .map((dep) => [dep.original, pin(dep.path)])
    );
    const key = createHash("sha256")
      .update(source)
      .update(JSON.stringify(imports))
      .digest("hex");
    keys.set(path, key);
    modules.set(key, { source, imports });
    return key;
  }
  return "export { GET as " + name + ' } from "' + pin(entry) + '";';
}

try {
  const entries = [];
  for (const [name, commit] of Object.entries(releases))
    entries.push(await archive({ name, commit }));
  const result = await build({
    ...options,
    stdin: { contents: entries.join("\n") },
    minify: true,
    banner: { js: 'import "server-only";\n' },
    plugins: [
      {
        name: "pinned-cards",
        setup(builder) {
          builder.onResolve({ filter: /.*/ }, ({ path, importer }) => {
            if (path === "@napi-rs/canvas") return { path, external: true };
            const key = modules.get(importer)?.imports[path] ?? path;
            if (!modules.has(key)) throw new Error("Unpinned import " + path);
            return { namespace: "cards", path: key };
          });
          builder.onLoad({ filter: /.*/, namespace: "cards" }, ({ path }) => ({
            contents: modules
              .get(path)
              .source.replace(
                /^export const RISO_CSS_VARIABLES = (\{(?:\s+"--pw-[a-z-]+": RISO\.\w+,)+\s*\}) as const;$/m,
                "export const RISO_CSS_VARIABLES = /* @__PURE__ */ (() => ($1))();"
              ),
            loader: "ts",
          }));
        },
      },
    ],
  });
  const bytes = result.outputFiles[0].contents;
  if (check) {
    if (!readFileSync(destination).equals(bytes))
      throw new Error(
        "The archived card handlers differ from the release sources."
      );
    symlinkSync(join(repo, "node_modules"), join(temp, "node_modules"), "dir");
    execFileSync(
      process.execPath,
      [
        "--import",
        "./lib/paws/testing/register-ts-resolution.mjs",
        "./scripts/verify-cat-cards.mjs",
        temp,
        ...Object.keys(releases),
      ],
      { cwd: join(repo, "apps/paws"), stdio: "inherit" }
    );
  } else {
    writeFileSync(destination, bytes);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
