import type { MetricValues } from "@/lib/cc/metric-values";

function readAttribute(options: { html: string; name: string }) {
  const value = new RegExp(`${options.name}="(\\d+)"`)
    .exec(options.html)
    ?.at(1);
  return value === undefined ? undefined : Number(value);
}

/** Return the reactions as likes and the comments of a public LinkedIn post page, read from its `data-num-reactions` and `data-num-comments` attributes, or `undefined` when it has neither. */
export function readLinkedinCounts(html: string) {
  const values = {
    likes: readAttribute({ html, name: "data-num-reactions" }),
    comments: readAttribute({ html, name: "data-num-comments" }),
  } satisfies MetricValues;
  return values.likes === undefined && values.comments === undefined
    ? undefined
    : values;
}
