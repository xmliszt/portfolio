import { CcButton } from "@/app/cc/_ui/cc-button";

type LoginFormProps = { failed: boolean };

export function LoginForm(props: LoginFormProps) {
  return (
    <form
      action="/api/cc/auth/google"
      method="post"
      aria-label="Sign in"
      className="bg-card flex w-full max-w-[380px] flex-col gap-y-3 border p-7"
    >
      <div className="flex flex-col gap-y-1">
        <span className="text-primary font-[family-name:var(--cc-font-display)] text-xl font-bold tracking-[0.04em]">
          CC//
        </span>
        <span className="text-muted-foreground text-[10.5px] tracking-[0.04em] uppercase">
          CC.LIYUXUAN.DEV · RESTRICTED
        </span>
      </div>
      {props.failed && (
        <p role="alert" className="text-cc-warn">
          Sign-in failed. Try again with the owner’s Google account.
        </p>
      )}
      <CcButton type="submit" variant="primary">
        Continue with Google
      </CcButton>
      <span className="text-muted-foreground text-[11px]">
        Access is limited to the owner’s Google account.
      </span>
    </form>
  );
}
