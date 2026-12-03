"use client";

import { useActionState, useState } from "react";
import { signIn, signUp } from "../actions";

export default function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [state, action, pending] = useActionState(mode === "in" ? signIn : signUp, null as null | { error?: string });

  return (
    <main className="shell login" style={{ minHeight: "100vh", justifyContent: "center", paddingBottom: 20 }}>
      <div className="hero" style={{ padding: "36px 28px 28px", gap: 22 }}>
        <div style={{ textAlign: "center" }}>
          <div className="serif" style={{ fontSize: 44 }}>Flat Management</div>
          <div style={{ color: "var(--accent)", marginTop: 10, fontSize: 17, fontWeight: 600 }}>Rooms, shops &amp; monthly rent</div>
        </div>
        <form action={action} className="stack">
          <label className="f">Email<input name="email" type="email" required autoComplete="email" /></label>
          <label className="f">Password<input name="password" type="password" required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} /></label>
          {state?.error && <div className="err">{state.error}</div>}
          <button className="btn block" disabled={pending}>{pending ? "Please wait…" : mode === "in" ? "Sign in  →" : "Create account →"}</button>
        </form>
        <button className="btn ghost" type="button" onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "First time? Create account" : "Have an account? Sign in"}
        </button>
      </div>
    </main>
  );
}
