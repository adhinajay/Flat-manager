"use client";

import { useActionState, useState } from "react";
import { signIn } from "../actions";

export default function Login() {
  const [role, setRole] = useState<"owner" | "caretaker">("owner");
  const [state, action, pending] = useActionState(signIn, null as null | { error?: string });

  return (
    <main className="shell login" style={{ minHeight: "100vh", justifyContent: "center", paddingBottom: 20 }}>
      <div className="hero" style={{ padding: "36px 28px 28px", gap: 22 }}>
        <div style={{ textAlign: "center" }}>
          <div className="serif" style={{ fontSize: 44 }}>FlatEase</div>
          <div style={{ color: "var(--accent)", marginTop: 10, fontSize: 17, fontWeight: 600 }}>Rooms, shops &amp; monthly rent</div>
        </div>

        <div className="roletabs" role="tablist" aria-label="Login as">
          {(["owner", "caretaker"] as const).map((r) => (
            <button key={r} type="button" role="tab" aria-selected={role === r} className={role === r ? "on" : ""} onClick={() => setRole(r)}>
              {r === "owner" ? "Owner" : "Caretaker"}
            </button>
          ))}
        </div>

        <form action={action} className="stack">
          <input type="hidden" name="role" value={role} />
          <label className="f">Email<input name="email" type="email" required autoComplete="email" /></label>
          <label className="f">Password<input name="password" type="password" required autoComplete="current-password" /></label>
          {state?.error && <div className="err">{state.error}</div>}
          <button className="btn block" disabled={pending}>
            {pending ? "Signing in…" : `Sign in as ${role === "owner" ? "Owner" : "Caretaker"}  →`}
          </button>
        </form>
      </div>
    </main>
  );
}
