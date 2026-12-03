"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(signIn, null as null | { error?: string });

  return (
    <main className="shell login" style={{ minHeight: "100vh", justifyContent: "center", paddingBottom: 20 }}>
      <div className="hero" style={{ padding: "36px 28px 28px", gap: 22 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <div style={{ width: 88, height: 88, borderRadius: 26, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
            <img src="/logo-icon.png" alt="" width={60} height={66} style={{ width: 60, height: "auto" }} />
          </div>
          <h1 style={{ fontFamily: "var(--sans), sans-serif", fontSize: 34, fontWeight: 700, letterSpacing: "-0.01em" }}>
            <span style={{ color: "#eef3ec" }}>Flat</span><span style={{ color: "#2fc27a" }}>Ease</span>
          </h1>
          <div style={{ color: "var(--accent)", fontSize: 16, fontWeight: 600, marginTop: -6 }}>Manage with ease</div>
        </div>
        <form action={action} className="stack">
          <label className="f">Email<input name="email" type="email" required autoComplete="email" /></label>
          <label className="f">Password<input name="password" type="password" required autoComplete="current-password" /></label>
          {state?.error && <div className="err">{state.error}</div>}
          <button className="btn block" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
