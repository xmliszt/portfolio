# Paws (paws.garden)

Invite link previews (`/cards/<version>/<code>`) are cached forever. When a change alters how a cat is drawn (`lib/paws/render/`, `lib/paws/sim/`, `lib/paws/share/draw-cat-card.ts`), raise `CAT_CARD.version` in `lib/paws/share/cat-card.ts`. `lib/paws/share/cat-card-source.test.ts` fails until you update it.
