type HideableEntry =
  | { kind: "text"; body: string }
  | { kind: "doodle"; drawing: unknown };

export function isEntryHidden(entry: HideableEntry) {
  return entry.kind === "text"
    ? entry.body === ""
    : entry.drawing === undefined;
}
