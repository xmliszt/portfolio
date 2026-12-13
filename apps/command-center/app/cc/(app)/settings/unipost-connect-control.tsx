"use client";

import { useState, useTransition } from "react";

import { CcButton } from "@/app/cc/_ui/cc-button";
import { listUniPostProfiles } from "@/app/cc/(app)/_actions/list-unipost-profiles";
import { startUniPostConnect } from "@/app/cc/(app)/_actions/start-unipost-connect";
import { MANAGED_PUBLISH_PLATFORMS } from "@/lib/cc/managed-publish/platforms";
import { PLATFORMS } from "@/lib/cc/platforms";

export function UniPostConnectControl() {
  const [profiles, setProfiles] = useState<
    { id: string; name: string }[] | undefined
  >();
  const [profile, setProfile] = useState("");
  const [platform, setPlatform] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function loadProfiles() {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await listUniPostProfiles();
        if (result.kind === "error") {
          setError(result.message);
          return;
        }
        if (result.profiles.length === 0) {
          setError("Create a profile in UniPost first.");
          return;
        }
        setProfiles(result.profiles);
        setProfile(
          result.profiles.length === 1 ? (result.profiles.at(0)?.id ?? "") : ""
        );
      } catch {
        setError("Could not load UniPost profiles. Try again.");
      }
    });
  }

  function connect() {
    setError(undefined);
    startTransition(async () => {
      try {
        const result = await startUniPostConnect({
          platform,
          profileId: profile,
        });
        if (result.kind === "error") {
          setError(result.message);
          return;
        }
        window.location.assign(result.url);
      } catch {
        setError("Could not start the connection. Try again.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-y-1.5">
      {profiles === undefined ? (
        <CcButton
          type="button"
          size="sm"
          className="w-fit"
          disabled={pending}
          onClick={loadProfiles}
        >
          {pending ? "LOADING…" : "CONNECT A SOCIAL ACCOUNT"}
        </CcButton>
      ) : (
        <div className="flex flex-wrap items-end gap-x-2 gap-y-2">
          <label className="flex flex-col gap-y-1">
            UniPost profile
            <select
              className="cc-input"
              value={profile}
              onChange={(event) => setProfile(event.currentTarget.value)}
            >
              <option value="">Choose profile</option>
              {profiles.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-y-1">
            Platform
            <select
              className="cc-input"
              value={platform}
              onChange={(event) => setPlatform(event.currentTarget.value)}
            >
              <option value="">Choose platform</option>
              {MANAGED_PUBLISH_PLATFORMS.map((item) => (
                <option key={item} value={item}>
                  {PLATFORMS[item].label}
                </option>
              ))}
            </select>
          </label>
          <CcButton
            type="button"
            size="sm"
            onClick={connect}
            disabled={pending || profile === "" || platform === ""}
          >
            {pending ? "CONNECTING…" : "CONTINUE TO SIGN IN"}
          </CcButton>
        </div>
      )}
      {error !== undefined && (
        <p role="alert" className="text-cc-warn">
          {error}
        </p>
      )}
    </div>
  );
}
