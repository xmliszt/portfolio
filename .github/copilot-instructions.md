# Project Guidelines

## Build and Verify
- Install dependencies with `npm install`.
- Start local development with `npm run dev`.
- Create production build with `npm run build`.
- Run lint checks with `npm run lint` (or `npm run lint:fix` when requested).
- Format with `npm run format:fix` when style drift appears.

## Architecture
- Next.js App Router workspaces live in `apps/portfolio`, `apps/laundromat`, `apps/paws`, and `apps/command-center`. Each workspace owns its `app/`, `components/`, and `lib/`.
- Author Portfolio content in `apps/portfolio/content/`. Velite generates `apps/portfolio/.velite/`, which Portfolio imports through `#site/content`.
- Put code that multiple workspaces use in `packages/`.
- Craft demo stations live in `apps/portfolio/app/craft/stations/`. The source generates `apps/portfolio/app/craft/__generated__/`.

## Conventions
- Use TypeScript with strict typing. Prefer `type` over `interface`.
- Prefer `@/` imports for workspace code; keep relative imports only when same-folder and simple.
- Keep imports sorted to satisfy `simple-import-sort` rules.
- Prefer named exports for reusable components.
- Use Tailwind utility classes for layout; prefer flex/grid with `gap-*` over margin/space utility chains.
- Use `cn` from `@/lib/utils` when class composition is conditional.
- Avoid `any` and avoid unsafe `as` assertions unless there is no practical alternative.

## Content and Generation Pitfalls
- Do not edit `apps/portfolio/.velite/` or `apps/portfolio/app/craft/__generated__/` directly.
- The Portfolio build runs `apps/portfolio/scripts/generate-station-code.js` before `next build`. Keep this ordering when changing its build.
- When changing craft station source files, regenerate with `npm run codegen:craft`.
- App docs, changelogs and FAQs support localized paths under `apps/portfolio/content/apps/<appId>/<locale>/...` and fall back to the default locale.
- Velite path metadata can vary in shape; prefer segment-based path parsing over rigid single-regex assumptions.
- Post drafts are filtered in production via Velite prepare logic; keep this behavior intact unless explicitly changing publishing rules.

## Knowledge Base

- Refer to `.claude/` folder for best way to work.
- Never exceed 60% context. 
- Split work into 4 phases: Research → Plan → Implement → Validate. Clear context between each. 
- Track your progress in `.github/memories` folder with your own file structure to keep track of important specs and decisions made.

## Key References
- `package.json`
- `apps/portfolio/velite.config.ts`
- `eslint.config.cjs`
- `.rules`
- `apps/portfolio/tsconfig.json`
- `apps/portfolio/scripts/generate-station-code.js`
- `apps/portfolio/app/posts/[slug]/page.tsx`
- `apps/portfolio/app/apps/[app_id]/changelogs/page.tsx`
