const styles = `
  :root {
    color-scheme: light dark;
    --background: hsl(0 0% 100%);
    --foreground: hsl(20 14.3% 4.1%);
    --muted: hsl(25 5% 40%);
    --border: hsl(20 5.9% 80%);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --background: hsl(20 4.3% 4.1%);
      --foreground: hsl(60 9.1% 97.8%);
      --muted: hsl(24 5.4% 68%);
      --border: hsl(12 6.5% 25.1%);
    }
  }
  body {
    margin: 0;
    min-block-size: 100svh;
    display: grid;
    place-items: center;
    background: var(--background);
    color: var(--foreground);
    font-family: "Source Serif 4", Georgia, "Songti SC", "Noto Serif CJK SC", serif;
    font-synthesis: none;
  }
  main {
    display: grid;
    justify-items: center;
    row-gap: 2.125rem;
    padding: 3rem 1.25rem 5rem;
    text-align: center;
  }
  svg {
    display: block;
    inline-size: min(76vw, 21rem);
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  header {
    display: grid;
    row-gap: .4rem;
  }
  h1 {
    margin: 0;
    font-size: clamp(2.25rem, 7vw, 2.875rem);
    font-weight: 400;
    line-height: 1.4;
    letter-spacing: .12em;
    padding-inline-start: .12em;
  }
  p {
    margin: 0;
    font-style: italic;
    font-size: 1.25rem;
    line-height: 1.6;
    color: var(--muted);
  }
  .actions {
    display: flex;
    align-items: center;
    justify-content: center;
    column-gap: 1rem;
  }
  button, a {
    display: inline-flex;
    align-items: center;
    min-block-size: 44px;
    box-sizing: border-box;
    font: 1rem/1.5 Inter, system-ui, sans-serif;
    color: inherit;
    text-decoration: none;
    background: none;
    padding: .5rem .25rem;
    border: 0;
    cursor: pointer;
  }
  button:focus-visible, a:focus-visible {
    outline: 2px solid var(--foreground);
    outline-offset: 4px;
  }
  .login {
    padding-inline: 1.375rem;
    border-radius: 2rem;
    color: var(--background);
    background: var(--foreground);
  }
  .actions button { color: var(--muted); }
  .actions span {
    block-size: 1rem;
    border-inline-start: 1px solid var(--border);
  }
  @media (max-width: 19rem) {
    .actions { flex-direction: column; }
    .actions span { display: none; }
  }
  @media (hover: hover) {
    a:hover, .actions button:hover {
      text-decoration: underline;
      text-underline-offset: .25em;
    }
    .login:hover { opacity: .82; }
  }
`;

const landscape = `<svg aria-hidden="true" viewBox="0 0 360 132" fill="none" stroke="currentColor">
  <circle cx="214" cy="37" r="16" stroke-width=".9"/>
  <g stroke-width=".9">
    <path d="M124 27q6 0 9 4 2-5 7-6m5-10q4-1 7 2 1-3 5-5m-5 25q4-1 7 2 1-3 5-4"/>
    <path d="M66 80q16-4 26-11l8-2 9-5 8 2 8-3 18-12 7-1 6-5 5 2 4-1 12 8 9 3 17 11 8 2 9 5" opacity=".55"/>
    <path d="M152 72l19-6 12-7 12 1 10-6 10 2 8-3 5 2 5-1 19 10 10 4" opacity=".4"/>
    <path d="M179 80q30-4 55-16l8-1 14-6 8 1 14-7 8-1 22 11 11 1 18 8" opacity=".75"/>
    <path d="M21 62l23 3 15 7 12 1 18 8 17 3 13 4H7m224 1h124m-108-2 24-6 8-6 9 1 13-6 12 1 12-3 15 4"/>
    <path d="M46 92h28m-9 5h33m-18 5h43m-8-9h18m98 2h61m-16 5h41m-74 4h16m-60 6h25m-123 1h24m-10 7h48m-25 6h13m56-7h22"/>
  </g>
  <g stroke-width="1.3">
    <path d="M65 73l1-26m-10 18 10-7 9 6m-17-5 8-7 7 7m-12-6 5-9 4 9M81 79l1-18m-8 13 8-6 7 6m-12-6 5-9 5 9"/>
    <path d="M154 99q19 3 45-1l-6 5q-15 2-33 0z" fill="currentColor"/>
    <path d="M177 99l-1-28q-2 7-13 24l14-1m2-17 11 17-11 1"/>
  </g>
</svg>`;

export function renderStudioDocument(signedIn: boolean) {
  const controls = signedIn
    ? `<div class="actions">
        <a href="/posts" rel="noreferrer">Published posts</a>
        <span aria-hidden="true"></span>
        <form method="post" action="/studio/logout">
          <button type="submit">Sign out</button>
        </form>
      </div>`
    : `<form method="post" action="/studio/auth">
        <button class="login" type="submit">Sign in with Google</button>
      </form>`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Writing studio</title>
    <style>${styles}</style>
  </head>
  <body>
    <main>
      ${landscape}
      <header>
        <h1 lang="zh-Hans">碎碎念</h1>
        <p>Writing studio</p>
      </header>
      ${controls}
    </main>
  </body>
</html>`;
}
