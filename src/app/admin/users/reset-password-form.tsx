"use client";

import { useActionState } from "react";

export type PasswordResetState = { error: string } | { success: string } | null;

export function ResetPasswordForm({
  action
}: {
  action: (state: PasswordResetState, formData: FormData) => Promise<PasswordResetState>;
}) {
  const [state, submit, pending] = useActionState(action, null);

  return (
    <details open={state !== null}>
      <summary className="btn btn-outline" style={{ padding: "6px 10px" }}>Reset password</summary>
      <form action={submit} style={{ display: "grid", gap: 8, marginTop: 8 }}>
        <label className="form-field">
          <span>New password</span>
          <input
            className="form-input"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={10}
            maxLength={1024}
            required
          />
        </label>
        <label className="form-field">
          <span>Confirm password</span>
          <input
            className="form-input"
            name="confirmation"
            type="password"
            autoComplete="new-password"
            minLength={10}
            maxLength={1024}
            required
          />
        </label>
        {state && ("error" in state
          ? <p className="auth-error" role="alert">{state.error}</p>
          : <p role="status">{state.success}</p>)}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save new password"}
        </button>
      </form>
    </details>
  );
}
