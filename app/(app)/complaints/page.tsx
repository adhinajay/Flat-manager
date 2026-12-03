import { getMe } from "@/lib/me";
import { supabase } from "@/lib/supabase";
import { addComplaint, updateComplaint } from "../../actions";

export const dynamic = "force-dynamic";

type C = { id: string; unit_id: string; message: string; status: string; reply: string | null; created_at: string };
const label: Record<string, string> = { open: "Open", in_progress: "In progress", resolved: "Resolved" };
const pill: Record<string, string> = { open: "Overdue", in_progress: "Due", resolved: "Paid" };

export default async function Complaints({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s = "active" } = await searchParams;
  const me = await getMe();
  const sb = await supabase();
  const [{ data: units }, { data: list }] = await Promise.all([
    sb.from("units").select("id, name, caretaker_name").order("name"),
    sb.from("complaints").select("*").order("created_at", { ascending: false }),
  ]);
  const unitName = new Map((units ?? []).map((u) => [u.id, u]));
  const all = (list ?? []) as C[];
  const shown = me.isCaretaker ? all : all.filter((c) => (s === "resolved" ? c.status === "resolved" : c.status !== "resolved"));
  const date = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <>
      <h1>{me.isCaretaker ? "Complaints" : "Issues"}</h1>

      {me.isCaretaker && (units ?? []).length > 0 && (
        <form action={addComplaint} className="card stack">
          <h2>Raise a complaint</h2>
          {(units ?? []).length > 1 ? (
            <label className="f">Shop / room
              <select name="unit_id">{(units ?? []).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select>
            </label>
          ) : <input type="hidden" name="unit_id" value={units![0].id} />}
          <label className="f">What’s the problem?<textarea name="message" required placeholder="e.g. Water leaking from the ceiling" /></label>
          <button className="btn block">Send to owner</button>
        </form>
      )}

      {!me.isCaretaker && (
        <div className="chips">
          <a href="/complaints" className={`chip ${s !== "resolved" ? "on" : ""}`}>Open ({all.filter((c) => c.status !== "resolved").length})</a>
          <a href="/complaints?s=resolved" className={`chip ${s === "resolved" ? "on" : ""}`}>Resolved</a>
        </div>
      )}

      {me.isCaretaker && all.length > 0 && <h2>Your complaints</h2>}
      {shown.length === 0 && <div className="card empty">{me.isCaretaker ? "No complaints yet." : "Nothing here."}</div>}

      {shown.map((c) => {
        const u = unitName.get(c.unit_id);
        return (
          <div key={c.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="between">
              <span><b>{u?.name ?? "Unit"}</b> <span className="muted small">{u?.caretaker_name ?? ""}</span></span>
              <span className={`pill ${pill[c.status]}`}>{label[c.status]}</span>
            </div>
            <div>{c.message}</div>
            <div className="muted small">{date(c.created_at)}</div>
            {c.reply && <div className="card good" style={{ padding: 10 }}><div className="small" style={{ color: "var(--accent)" }}>Owner’s reply</div>{c.reply}</div>}
            {!me.isCaretaker && (
              <form action={updateComplaint} className="stack">
                <input type="hidden" name="id" value={c.id} />
                <div className="grid2">
                  <select name="status" defaultValue={c.status} aria-label="Status">
                    <option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option>
                  </select>
                  <button className="btn">Update</button>
                </div>
                <input name="reply" defaultValue={c.reply ?? ""} placeholder="Reply to tenant (optional)" aria-label="Reply" />
              </form>
            )}
          </div>
        );
      })}
    </>
  );
}
