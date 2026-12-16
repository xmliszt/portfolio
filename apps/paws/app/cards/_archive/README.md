# Paws card archive

An invite preview URL identifies one JPEG forever. The route loads `build/handlers.mjs` on the server only for an older version. Each export contains the decoder, palette, drawing code and HTTP handler from that release. Only modules whose source and imported modules match are shared. The native canvas stays external.

Normal builds use the checked-in file and need no Git history. To verify the archive from a full checkout, install the repository lockfile with `npm ci`, then run `node apps/paws/scripts/archive-cat-cards.mjs --check` from the repository root. The generator uses Git, tar and the repository's esbuild 0.25.12. The seven releases used @napi-rs/canvas 1.0.11. Compare JPEGs on the same CPU and native library build because rasterisation can vary across machines.

Before changing the current card, pin the last production commit for that version in `scripts/archive-cat-cards.mjs`. Run the generator without `--check`, add the version to the route and check the old JPEGs against the previous deployment on cache misses. Keep existing pins fixed. Raise the live version and update the source hash as described in the Paws project instructions.
