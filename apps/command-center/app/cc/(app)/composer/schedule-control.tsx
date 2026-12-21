"use client";

import { useId, useState, useTransition } from "react";

import { CcButton } from "@/app/cc/_ui/cc-button";
import { CcField } from "@/app/cc/_ui/cc-field";
import { schedulePost } from "@/app/cc/(app)/_actions/schedule-post";
import type { PostRow } from "@/lib/cc/data/cc-rows";
import { formatSgt, type SgtPattern } from "@/lib/cc/format-sgt";
import { sgtToUtc } from "@/lib/cc/sgt-to-utc";

type ScheduleControlProps = {
  post: PostRow;
  freepost?: {
    onEditingChange: (_editing: boolean) => void;
    disabled: boolean;
  };
};

type ScheduleMessage = { kind: "done" | "error"; text: string };

function toSgtField(options: { at: string | null; pattern: SgtPattern }) {
  return options.at === null
    ? ""
    : formatSgt({ date: new Date(options.at), pattern: options.pattern });
}

export function ScheduleControl(props: ScheduleControlProps) {
  const fieldId = useId();
  const savedDate = toSgtField({
    at: props.post.scheduled_at,
    pattern: "yyyy-MM-dd",
  });
  const savedTime = toSgtField({
    at: props.post.scheduled_at,
    pattern: "HH:mm",
  });
  const [date, setDate] = useState(savedDate);
  const [time, setTime] = useState(savedTime);
  const [message, setMessage] = useState<ScheduleMessage | undefined>(
    undefined
  );
  const [isPending, startTransition] = useTransition();

  function changeTime(options: { date: string; time: string }) {
    setDate(options.date);
    setTime(options.time);
    props.freepost?.onEditingChange(
      options.date !== savedDate || options.time !== savedTime
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || props.freepost?.disabled) return;
    setMessage(undefined);
    startTransition(async () => {
      try {
        const at = sgtToUtc({ date, time });
        if (props.freepost && at.getTime() <= Date.now()) {
          setMessage({ kind: "error", text: "Choose a future time in SGT." });
          return;
        }
        await schedulePost({
          postId: props.post.id,
          scheduledAt: at.toISOString(),
        });
        props.freepost?.onEditingChange(false);
        setMessage({ kind: "done", text: "Scheduled. Replies moved with it." });
      } catch {
        setMessage({ kind: "error", text: "Could not schedule. Try again." });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={props.freepost ? "Save Freepost time in CC" : "Schedule post"}
      className="flex flex-wrap items-end gap-x-3 gap-y-2"
    >
      <CcField label="DATE (SGT)" htmlFor={`${fieldId}-date`}>
        <input
          id={`${fieldId}-date`}
          type="date"
          required
          disabled={props.freepost && (isPending || props.freepost.disabled)}
          className="cc-input"
          value={date}
          onChange={(event) => changeTime({ date: event.target.value, time })}
        />
      </CcField>
      <CcField label="TIME (SGT)" htmlFor={`${fieldId}-time`}>
        <input
          id={`${fieldId}-time`}
          type="time"
          required
          disabled={props.freepost && (isPending || props.freepost.disabled)}
          className="cc-input"
          value={time}
          onChange={(event) => changeTime({ date, time: event.target.value })}
        />
      </CcField>
      <CcButton
        type="submit"
        size="sm"
        variant="primary"
        disabled={isPending || props.freepost?.disabled}
      >
        {isPending
          ? "SAVING…"
          : props.freepost
            ? "Save time in CC"
            : props.post.scheduled_at === null
              ? "SCHEDULE"
              : "RESCHEDULE"}
      </CcButton>
      {message !== undefined && (
        <span
          role={message.kind === "error" ? "alert" : "status"}
          className={
            message.kind === "error"
              ? "text-cc-warn text-[12px]"
              : "text-cc-ok text-[12px]"
          }
        >
          {message.text}
        </span>
      )}
    </form>
  );
}
