"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import { beginFreepostSchedule } from "@/lib/cc/freepost/begin-freepost-schedule";
import {
  type FreepostActionResult,
  updateFreepostSchedule,
} from "@/lib/cc/freepost/update-freepost-schedule";

export async function scheduleFreepost(
  input:
    | {
        kind: "confirm";
        postId: string;
        updatedAt: string;
        revision: string;
        scheduledAt: string;
        accountId: string;
        coverIndex: number | null;
        confirmed: boolean;
      }
    | {
        kind: "retry" | "check" | "cancel";
        postId: string;
        operationId: string;
      }
): Promise<FreepostActionResult> {
  await requireCcOwner();
  try {
    if (input.kind === "cancel" || input.kind === "check") {
      return await updateFreepostSchedule({ ...input, command: input.kind });
    }
    let operation: { postId: string; operationId: string };
    if (input.kind === "confirm") {
      if (input.confirmed !== true)
        return {
          kind: "error",
          message: "Confirm the draft, account and time first.",
        };
      const started = await beginFreepostSchedule(input);
      if (started.kind === "error") return started;
      operation = {
        postId: input.postId,
        operationId: started.operationId,
      };
    } else {
      operation = input;
    }
    const draft = await updateFreepostSchedule({
      ...operation,
      command: "create",
    });
    if (draft.kind !== "ok") return draft;
    const ready = await updateFreepostSchedule({
      ...operation,
      command: "submit",
    });
    if (ready.kind !== "ready") return ready;
    return await updateFreepostSchedule({ ...operation, command: "submit" });
  } catch {
    return {
      kind: "error",
      message:
        "CC could not finish the Freepost request. Reload and check the schedule status.",
    };
  } finally {
    revalidatePath("/cc", "layout");
  }
}
