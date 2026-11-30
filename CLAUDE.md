# CLAUDE.md

## Laundromat (laundro.cafe)

- Before finishing a laundromat change, decide whether it gets a notice board entry, following `docs/laundromat-board-updates.md`. Say the decision in the PR body.
- Before drawing or editing scene objects, read `docs/laundromat-isometric.md`.

## Paws (paws.garden)

- Invite link previews (`/cards/<version>/<code>`) are cached forever. When a change alters how a cat is drawn (`apps/paws/lib/paws/render/`, `apps/paws/lib/paws/sim/`, `apps/paws/lib/paws/share/draw-cat-card.ts`), raise `CAT_CARD.version` in `apps/paws/lib/paws/share/cat-card.ts`. `apps/paws/lib/paws/share/cat-card-source.test.ts` fails until you update it.
