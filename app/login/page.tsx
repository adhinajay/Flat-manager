"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(signIn, null as null | { error?: string });

  return (
    <main className="shell login" style={{ minHeight: "100vh", justifyContent: "center", paddingBottom: 20 }}>
      <div className="hero" style={{ padding: "36px 28px 28px", gap: 22 }}>
        <div style={{ textAlign: "center" }}>
          <div className="serif" style={{ fontSize: 44 }}>FlatEase</div>
          <div style={{ color: "var(--accent)", marginTop: 10, fontSize: 17, fontWeight: 600 }}>Rooms, shops &amp; monthly rent</div>
        </div>

        <form action={action} className="stack">
          <label className="f">Email<input name="email" type="email" required autoComplete="email" /></label>
          <label className="f">Password<input name="password" type="password" required autoComplete="current-password" /></label>
          {state?.error && <div className="err">{state.error}</div>}
          <button className="btn block" disabled={pending}>
            {pending ? "Signing in…" : "Sign in  →"}
          </button>
        </form>
      </div>
    </main>
  );
}
