"use server";

import { redirect } from "next/navigation";

import { isCcOwnerEmail } from "@/lib/cc/auth/is-cc-owner-email";
import { createCcAuthClient } from "@/lib/cc/supabase/create-cc-auth-client";

export type SignInState = { kind: "idle" } | { kind: "error"; message: string };

export async function signIn(
  _previous: SignInState,
  formData: FormData
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!isCcOwnerEmail(email)) {
    return { kind: "error", message: "That email or password is wrong." };
  }
  const captchaToken = formData.get("captchaToken");
  if (typeof captchaToken !== "string" || captchaToken.length === 0) {
    return {
      kind: "error",
      message: "Complete the security check and try again.",
    };
  }
  const supabase = await createCcAuthClient();
  if (!supabase) {
    return { kind: "error", message: "Sign-in is unavailable." };
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  });
  if (error || !isCcOwnerEmail(data.user?.email)) {
    if (data.session !== null) await supabase.auth.signOut({ scope: "local" });
    return { kind: "error", message: "That email or password is wrong." };
  }
  redirect("/");
}
