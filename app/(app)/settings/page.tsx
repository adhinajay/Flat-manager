import { redirect } from "next/navigation";
import { getMe } from "@/lib/me";
import { supabase } from "@/lib/supabase";
import { deleteLogin, linkLogin, resetLoginPassword, signOut } from "../../actions";
import CreateLogin from "./CreateLogin";

export const dynamic = "force-dynamic";

export default async function Settings() {
  const me = await getMe();
  if (me.isCaretaker) redirect("/");
  const sb = await supabase();
  const [{ data: units }, { data: people }] = await Promise.all([
    sb.from("units").select("id, name, caretaker_name, caretaker_id").order("name"),
    sb.from("profiles").select("id, role, full_name").order("full_name"),
  ]);
  const u = units ?? [];
  const tenants = (people ?? []).filter((p) => p.role === "caretaker");
  const owners = (people ?? []).filter((p) => p.role !== "caretaker");

  return (
    <>
      <h1>Settings</h1>
      <div className="card">
        <div className="muted small">Signed in as</div>
        <div>{me.name} · {me.email}</div>
      </div>

      <CreateLogin units={u} />

      <h2>Tenant logins</h2>
      {tenants.length === 0 && <div className="card muted">No tenant logins yet.</div>}
      {tenants.map((t) => {
        const linked = u.filter((x) => x.caretaker_id === t.id);
        return (
          <details key={t.id} className="card">
            <summary className="between">
              <span><b>{t.full_name ?? "Tenant"}</b><div className="muted small">{linked.map((x) => x.name).join(", ") || "Not linked to a unit"}</div></span>
              <span className="muted">＋</span>
            </summary>
            <div className="stack" style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
              <form action={linkLogin} className="row">
                <input type="hidden" name="user_id" value={t.id} />
                <select name="unit_id" defaultValue="" aria-label="Link to unit" className="grow">
                  <option value="" disabled>Link to another unit…</option>
                  {u.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.caretaker_name ?? ""}</option>)}
                </select>
                <button className="btn ghost">Link</button>
              </form>
              <form action={resetLoginPassword} className="row">
                <input type="hidden" name="user_id" value={t.id} />
                <input name="password" minLength={6} required placeholder="New password" aria-label="New password" className="grow" />
                <button className="btn ghost">Reset</button>
              </form>
              <form action={deleteLogin}>
                <input type="hidden" name="user_id" value={t.id} />
                <button className="btn danger block">Delete this login</button>
              </form>
            </div>
          </details>
        );
      })}

      <h2>Owners</h2>
      <div className="card list" style={{ padding: 0 }}>
        {owners.map((o) => (
          <div key={o.id} className="between">
            <span>{o.full_name ?? "Owner"}{o.id === me.user?.id ? " (you)" : ""}</span>
            {o.id !== me.user?.id && (
              <form action={deleteLogin}><input type="hidden" name="user_id" value={o.id} /><button className="btn danger" style={{ minHeight: 36 }}>Remove</button></form>
            )}
          </div>
        ))}
      </div>

      <div className="card muted small">
        Install on your phone: iPhone → Safari → Share → <b>Add to Home Screen</b>. Android → Chrome menu → <b>Install app</b>.
      </div>
      <form action={signOut}><button className="btn ghost block">Sign out</button></form>
    </>
  );
}
