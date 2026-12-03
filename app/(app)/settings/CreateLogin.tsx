"use client";

import { useActionState, useState } from "react";
import { createLogin } from "../../actions";

type U = { id: string; name: string; caretaker_name: string | null; caretaker_id: string | null };

export default function CreateLogin({ units }: { units: U[] }) {
  const [role, setRole] = useState<"caretaker" | "owner">("caretaker");
  const [state, action, pending] = useActionState(createLogin, null as null | { error?: string; ok?: string });
  return (
    <form action={action} className="card stack">
      <h2>Add login</h2>
      <div className="switch">
        <button type="button" className={role === "caretaker" ? "on" : ""} onClick={() => setRole("caretaker")}>Tenant</button>
        <button type="button" className={role === "owner" ? "on" : ""} onClick={() => setRole("owner")}>Owner</button>
      </div>
      <input type="hidden" name="role" value={role} />
      {role === "caretaker" ? (
        <label className="f">Existing tenant / unit
          <select name="unit_id" required defaultValue="">
            <option value="" disabled>Choose…</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.name} · {u.caretaker_name ?? "no name"}{u.caretaker_id ? " (has login)" : ""}</option>
            ))}
          </select>
        </label>
      ) : (
        <label className="f">Owner name<input name="full_name" required /></label>
      )}
      <label className="f">Login email<input name="email" type="email" required autoComplete="off" /></label>
      <label className="f">Password<input name="password" type="text" required minLength={6} autoComplete="off" placeholder="At least 6 characters" /></label>
      {state?.error && <div className="err">{state.error}</div>}
      {state?.ok && <div className="small" style={{ color: "var(--accent)" }}>{state.ok}</div>}
      <button className="btn block" disabled={pending}>{pending ? "Creating…" : `Create ${role === "owner" ? "owner" : "tenant"} login`}</button>
    </form>
  );
}
