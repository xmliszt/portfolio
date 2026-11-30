import { redirect } from "next/navigation";

import { getCcOwner } from "@/lib/cc/auth/get-cc-owner";

import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in" };

type LoginPageProps = { searchParams: Promise<{ error?: string | string[] }> };

export default async function LoginPage(props: LoginPageProps) {
  if ((await getCcOwner()) !== undefined) redirect("/");
  const { error } = await props.searchParams;
  return (
    <main className="flex min-h-full items-center justify-center p-3">
      <LoginForm failed={error === "google"} />
    </main>
  );
}
