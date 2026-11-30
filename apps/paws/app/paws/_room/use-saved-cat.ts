"use client";

import { useEffect, useRef, useState } from "react";

import { fetchSavedCat } from "@/app/paws/_ui/fetch-saved-cat";
import { readAccessTokenSessionId } from "@/lib/paws/auth/read-access-token-session-id";
import type { SavedCat } from "@/lib/paws/cat-api-types";
import type { PawsSession } from "@/lib/paws/session-types";

const FIRST_RETRY_DELAY_MS = 3000;
const MAX_RETRY_DELAY_MS = 60_000;

/** Return the saved cat checked for the current member session, whether the lookup is done, and a setter for a newly made cat. */
export function useSavedCat(session: PawsSession) {
  const [savedCat, setSavedCat] = useState<SavedCat | undefined>(undefined);
  const [checkedFor, setCheckedFor] = useState<string | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const accessToken =
    session.kind === "member" ? session.accessToken : undefined;
  const sessionId =
    accessToken === undefined ? undefined : readAccessTokenSessionId(accessToken);
  const tokenRef = useRef(accessToken);

  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  useEffect(() => {
    const accessToken = tokenRef.current;
    if (sessionId === undefined || accessToken === undefined) return;
    const controller = new AbortController();
    const retry: { timer?: number } = {};
    void fetchSavedCat({ accessToken, signal: controller.signal }).then(
      (answer) => {
        if (controller.signal.aborted) return;
        if (answer.kind === "unreachable") {
          retry.timer = window.setTimeout(
            () => setAttempt((value) => value + 1),
            Math.min(FIRST_RETRY_DELAY_MS * 2 ** attempt, MAX_RETRY_DELAY_MS)
          );
          return;
        }
        if (answer.kind === "found") setSavedCat(answer.cat);
        setCheckedFor(sessionId);
      }
    );
    return () => {
      controller.abort();
      window.clearTimeout(retry.timer);
      setSavedCat(undefined);
    };
  }, [sessionId, attempt]);

  const isMemberChecked = sessionId !== undefined && checkedFor === sessionId;
  const isChecked = session.kind === "guest" || isMemberChecked;
  return {
    savedCat: isMemberChecked ? savedCat : undefined,
    setSavedCat,
    isChecked,
  };
}
