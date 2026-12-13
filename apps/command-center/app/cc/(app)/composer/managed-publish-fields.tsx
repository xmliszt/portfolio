"use client";

import { useEffect, useState } from "react";

import { getManagedPublishSetup } from "@/app/cc/(app)/_actions/get-managed-publish-setup";
import type { ManagedPublishPlatform } from "@/lib/cc/managed-publish/platforms";

type Setup = Awaited<ReturnType<typeof getManagedPublishSetup>>;

type ManagedPublishFieldsProps = {
  postId: string;
  platform: ManagedPublishPlatform;
  formId: string;
};

const PRIVACY_LABELS = {
  PUBLIC_TO_EVERYONE: "Everyone",
  MUTUAL_FOLLOW_FRIENDS: "Friends",
  FOLLOWER_OF_CREATOR: "Followers",
  SELF_ONLY: "Only me",
};

const FIELD_STYLE = "flex min-w-0 flex-col gap-y-1";

export function ManagedPublishFields(props: ManagedPublishFieldsProps) {
  const [setup, setSetup] = useState<Setup | undefined>();
  const [accountId, setAccountId] = useState<string | undefined>();
  const [privacy, setPrivacy] = useState("");
  const [paidPartnership, setPaidPartnership] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [videoDurationS, setVideoDurationS] = useState<number | undefined>();
  const [videoUnavailable, setVideoUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getManagedPublishSetup({ postId: props.postId, accountId }).then(
      (result) => {
        if (!cancelled) setSetup(result);
      },
      () => {
        if (!cancelled)
          setSetup({
            kind: "error",
            message:
              "Could not load publishing accounts. Reload and try again.",
          });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [props.postId, accountId]);

  function handleAccountChange(event: React.ChangeEvent<HTMLSelectElement>) {
    setAccountId(event.currentTarget.value || undefined);
    setPrivacy("");
    setPaidPartnership(false);
    setConfirmed(false);
  }

  function handleFormChange(event: React.ChangeEvent<HTMLFormElement>) {
    if (event.target.name !== "confirmed") setConfirmed(false);
  }

  function preventSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  if (setup === undefined) {
    return (
      <p role="status" className="text-muted-foreground text-[11px]">
        Loading publishing accounts…
      </p>
    );
  }
  if (setup.kind === "error") {
    return (
      <p role="status" className="text-cc-warn text-[11px]">
        {setup.message}{" "}
        <a
          className="underline"
          href="https://app.unipost.dev"
          target="_blank"
          rel="noreferrer"
        >
          Open UniPost
        </a>
      </p>
    );
  }

  const selectedAccount = accountId ?? setup.account?.id ?? "";
  const creator =
    setup.account?.id === selectedAccount ? setup.tiktok : undefined;
  const videoReady =
    creator?.kind !== "ok" ||
    creator.mediaType !== "video" ||
    (videoDurationS !== undefined &&
      (creator.maxVideoDurationS === undefined ||
        videoDurationS <= creator.maxVideoDurationS));
  return (
    <form
      id={props.formId}
      onChange={handleFormChange}
      onSubmit={preventSubmit}
      className="flex flex-wrap items-start gap-x-3 gap-y-2 text-[11px]"
    >
      <label className={FIELD_STYLE}>
        Account
        <select
          className="cc-input"
          name="accountId"
          required
          value={selectedAccount}
          onChange={handleAccountChange}
        >
          <option value="">Choose account</option>
          {setup.accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </label>
      {props.platform === "instagram" && (
        <label className={FIELD_STYLE}>
          Format
          <select
            className="cc-input"
            name="mediaType"
            required
            defaultValue=""
          >
            <option value="">Choose format</option>
            <option value="feed">Feed post</option>
            <option value="reels">Reel</option>
            <option value="story">Story (media only)</option>
          </select>
        </label>
      )}
      {props.platform === "youtube" && (
        <>
          <label className={FIELD_STYLE}>
            Visibility
            <select
              className="cc-input"
              name="visibility"
              required
              defaultValue=""
            >
              <option value="">Choose visibility</option>
              <option value="public">Public</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Private</option>
            </select>
          </label>
          <label className={FIELD_STYLE}>
            Audience
            <select
              className="cc-input"
              name="audience"
              required
              defaultValue=""
            >
              <option value="">Choose audience</option>
              <option value="kids">Made for kids</option>
              <option value="general">Not made for kids</option>
            </select>
          </label>
        </>
      )}
      {props.platform === "tiktok" && creator?.kind === "error" && (
        <p role="status" className="text-cc-warn">
          {creator.message}
        </p>
      )}
      {props.platform === "tiktok" &&
        creator === undefined &&
        selectedAccount !== "" && (
          <p role="status" className="text-muted-foreground">
            Loading TikTok privacy options…
          </p>
        )}
      {props.platform === "tiktok" && creator?.kind === "ok" && (
        <>
          {(creator.creatorNickname ?? creator.creatorUsername) !==
            undefined && (
            <span className="text-muted-foreground basis-full">
              TikTok account{" "}
              {creator.creatorNickname ?? creator.creatorUsername}
            </span>
          )}
          {creator.mediaType === "video" && (
            <>
              {setup.videoUrl !== undefined && (
                <video
                  src={setup.videoUrl}
                  preload="metadata"
                  controls
                  className="aspect-video w-full max-w-[220px] object-contain"
                  onError={() => setVideoUnavailable(true)}
                  onLoadedMetadata={(event) => {
                    const durationS = event.currentTarget.duration;
                    if (Number.isFinite(durationS) && durationS > 0) {
                      setVideoDurationS(durationS);
                      setVideoUnavailable(false);
                    }
                  }}
                />
              )}
              <input
                type="hidden"
                name="videoDurationS"
                value={videoDurationS ?? ""}
              />
              {creator.maxVideoDurationS !== undefined && (
                <p
                  className={
                    videoReady ? "text-muted-foreground" : "text-cc-warn"
                  }
                >
                  This account allows videos up to {creator.maxVideoDurationS}{" "}
                  seconds.
                </p>
              )}
              {videoDurationS === undefined && (
                <p className="text-muted-foreground">
                  {videoUnavailable
                    ? "CC could not read the video duration. Try another video."
                    : setup.videoUrl === undefined
                      ? "Upload the video to verify its duration."
                      : "Waiting for the video duration."}
                </p>
              )}
            </>
          )}
          <label className={FIELD_STYLE}>
            Audience
            <select
              className="cc-input"
              name="privacy"
              required
              value={privacy}
              onChange={(event) => setPrivacy(event.currentTarget.value)}
            >
              <option value="">Choose audience</option>
              {creator.privacy.map((level) => (
                <option
                  key={level}
                  value={level}
                  disabled={
                    paidPartnership &&
                    level !== "PUBLIC_TO_EVERYONE" &&
                    level !== "MUTUAL_FOLLOW_FRIENDS"
                  }
                >
                  {PRIVACY_LABELS[level]}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="flex flex-wrap gap-x-2 gap-y-1">
            <legend>Interactions</legend>
            <label>
              <input
                type="checkbox"
                name="allowComments"
                disabled={!creator.canComment}
              />{" "}
              Comments
            </label>
            {creator.mediaType === "video" && (
              <>
                <label>
                  <input
                    type="checkbox"
                    name="allowDuet"
                    disabled={!creator.canDuet}
                  />{" "}
                  Duet
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="allowStitch"
                    disabled={!creator.canStitch}
                  />{" "}
                  Stitch
                </label>
              </>
            )}
          </fieldset>
          <fieldset className="flex flex-wrap gap-x-2 gap-y-1">
            <legend>Commercial disclosure</legend>
            <label>
              <input type="checkbox" name="ownBrand" /> My brand
            </label>
            <label>
              <input
                type="checkbox"
                name="paidPartnership"
                checked={paidPartnership}
                disabled={
                  privacy === "SELF_ONLY" || privacy === "FOLLOWER_OF_CREATOR"
                }
                onChange={(event) =>
                  setPaidPartnership(event.currentTarget.checked)
                }
              />{" "}
              Paid partnership
            </label>
          </fieldset>
          <label className="basis-full">
            <input
              type="checkbox"
              name="confirmed"
              required
              disabled={!videoReady}
              checked={confirmed}
              onChange={(event) => setConfirmed(event.currentTarget.checked)}
            />{" "}
            I reviewed the post and media and agree to TikTok’s{" "}
            <a
              className="underline"
              href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en"
              target="_blank"
              rel="noreferrer"
            >
              Music Usage Confirmation
            </a>
            {paidPartnership && (
              <>
                {" "}
                and{" "}
                <a
                  className="underline"
                  href="https://www.tiktok.com/legal/page/global/bc-policy/en"
                  target="_blank"
                  rel="noreferrer"
                >
                  Branded Content Policy
                </a>
              </>
            )}
            .
          </label>
        </>
      )}
    </form>
  );
}
