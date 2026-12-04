const MULTIPLIERS: { [suffix: string]: number } = {
  "": 1,
  k: 1_000,
  m: 1_000_000,
  w: 10_000,
  万: 10_000,
};

const MAX_METRIC_VALUE = 2_147_483_647;

/** Return the number a count such as `1,240`, `1.2k`, `#3` or `1.2万` stands for, or `undefined` when `text` is not one or exceeds the `post_metrics` column range. */
export function parseMetricCount(text: string) {
  const match = /^#?(\d+(?:\.\d+)?)([kmw万]?)$/i.exec(
    text.trim().replace(/(\d),(?=\d{3}(?!\d))/g, "$1")
  );
  const multiplier = match ? MULTIPLIERS[match[2].toLowerCase()] : undefined;
  if (!match || multiplier === undefined) return undefined;
  const value = Math.round(Number(match[1]) * multiplier);
  return value > MAX_METRIC_VALUE ? undefined : value;
}
