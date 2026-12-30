import { foldAccents } from "./fold-accents";

/** Return `toc` with the accents removed from its links, but not from its titles. */
export function foldTocAccents(toc: Page["toc"]): Page["toc"] {
  return toc.map((entry) => ({
    ...entry,
    url: foldAccents(entry.url),
    items: foldTocAccents(entry.items),
  }));
}
