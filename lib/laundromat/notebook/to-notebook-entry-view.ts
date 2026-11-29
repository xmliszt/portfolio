import type {
  NotebookEntry,
  NotebookScript,
} from "@/lib/laundromat/supabase/notebook-types";
import { toNotebookScript } from "@/lib/laundromat/supabase/to-notebook-script";

import type { DoodleDrawing } from "./doodle-stroke";
import { maskProfanity } from "./mask-profanity";
import { parseDoodleDrawing } from "./parse-doodle-drawing";

export type NotebookEntryView = {
  id: number;
  page: number;
  lineStart: number;
  lineCount: number;
  signOff: string | null;
  script: NotebookScript;
  createdAt: string;
} & (
  | { kind: "text"; body: string }
  | { kind: "doodle"; drawing: DoodleDrawing | undefined }
);

export function toNotebookEntryView(entry: NotebookEntry): NotebookEntryView {
  const isHidden = entry.hidden_at !== null;
  const base = {
    id: entry.id,
    page: entry.page,
    lineStart: entry.line_start,
    lineCount: entry.line_count,
    signOff:
      isHidden || entry.sign_off === null
        ? null
        : maskProfanity(entry.sign_off),
    script: toNotebookScript(entry.script),
    createdAt: entry.created_at,
  };
  if (entry.kind === "doodle") {
    return {
      ...base,
      kind: "doodle",
      drawing: isHidden ? undefined : parseDoodleDrawing(entry.drawing),
    };
  }
  return {
    ...base,
    kind: "text",
    body: isHidden ? "" : maskProfanity(entry.body),
  };
}
