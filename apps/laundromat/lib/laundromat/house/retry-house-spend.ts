/** Call `spend` until it answers `true` or `false`, calling `wait` with each of `retryMs` after a call that throws; return that answer, or `undefined` when every call threw. */
export async function retryHouseSpend(options: {
  spend: () => Promise<boolean>;
  wait: (ms: number) => Promise<unknown>;
  retryMs: number[];
}) {
  for (const retryMs of [...options.retryMs, undefined]) {
    const answer = await options.spend().catch(() => undefined);
    if (answer !== undefined) return answer;
    if (retryMs !== undefined) await options.wait(retryMs);
  }
  return undefined;
}
