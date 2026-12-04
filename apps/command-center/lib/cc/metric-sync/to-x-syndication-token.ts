/** Return the `token` query value X's embed service expects for post `postId`. */
export function toXSyndicationToken(postId: string) {
  return ((Number(postId) / 1e15) * Math.PI)
    .toString(36)
    .replace(/(0+|\.)/g, "");
}
