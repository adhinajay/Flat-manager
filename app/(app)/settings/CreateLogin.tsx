"use client";

import { useActionState } from "react";
import { createLogin } from "../../actions";

type U = { id: string; name: string; caretaker_name: string | null; caretaker_id: string | null };

export default function CreateLogin({ units }: { units: U[] }) {
  const [state, action, pending] = useActionState(createLogin, null as null | { error?: string; ok?: string });
  return (
    <form action={action} className="card stack">
      <h2>Add tenant login</h2>
      <input type="hidden" name="role" value="caretaker" />
      <label className="f">Tenant / unit
        <select name="unit_id" required defaultValue="">
          <option value="" disabled>Choose</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>{u.name} · {u.caretaker_name ?? "no name"}{u.caretaker_id ? " (has login)" : ""}</option>
          ))}
        </select>
      </label>
      <label className="f">Login email<input name="email" type="email" required autoComplete="off" /></label>
      <label className="f">Password<input name="password" type="text" required minLength={6} autoComplete="off" placeholder="At least 6 characters" /></label>
      {state?.error && <div className="err">{state.error}</div>}
      {state?.ok && <div className="small" style={{ color: "var(--accent)" }}>{state.ok}</div>}
      <button className="btn block" disabled={pending}>{pending ? "Creating" : "Create tenant login"}</button>
    </form>
  );
}
