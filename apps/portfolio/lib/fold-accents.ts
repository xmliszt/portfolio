/** Return `text` without its accents, so "Données" becomes "Donnees". */
export function foldAccents(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "");
}
