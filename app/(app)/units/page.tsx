import Link from "next/link";
import { loadAll } from "@/lib/data";
import { inr } from "@/lib/rent";
import { getMe } from "@/lib/me";

export const dynamic = "force-dynamic";

const tabs = ["all", "occupied", "vacant", "rooms", "shops"] as const;

export default async function Units({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  const { f = "all", q = "" } = await searchParams;
  const { isCaretaker } = await getMe();
  const { units, tenants } = await loadAll(monthNone());
  const active = new Map(tenants.filter((t) => !t.end_date).map((t) => [t.unit_id, t]));
  const query = q.toLowerCase();

  const list = units
    .map((u) => ({ ...u, tenant: active.get(u.id) }))
    .filter((u) =>
      f === "rooms" ? u.kind === "room" : f === "shops" ? u.kind === "shop" : f === "vacant" ? !u.occupied : f === "occupied" ? u.occupied : true)
    .filter((u) => !query || u.name.toLowerCase().includes(query) || (u.caretaker_name ?? "").toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  return (
    <>
      <div className="between">
        <h1>Units</h1>
        {!isCaretaker && <Link href="/units/new" className="btn">+ Add unit</Link>}
      </div>

      <form>
        <input type="hidden" name="f" value={f} />
        <input name="q" defaultValue={q} placeholder="Search units or tenants…" aria-label="Search" style={{ borderRadius: 999 }} />
      </form>

      <div className="chips">
        {tabs.map((t) => (
          <Link key={t} href={`/units?f=${t}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={`chip ${f === t ? "on" : ""}`}>
            {t[0].toUpperCase() + t.slice(1)}
          </Link>
        ))}
      </div>

      {list.length === 0 && <div className="card empty">Nothing here yet.</div>}

      <div className="grid2">
        {list.map((u) => (
          <Link key={u.id} href={`/units/${u.id}`} className="card" style={{ color: "inherit", display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="between">
              <span className="muted small" style={{ textTransform: "uppercase", letterSpacing: ".06em" }}>{u.kind}</span>
              <span className={`pill ${u.occupied ? "Occupied" : "Vacant"}`}>{u.occupied ? "Occupied" : "Vacant"}</span>
            </div>
            <div className="mid" style={{ fontSize: 22 }}>{u.name}</div>
            <div className="muted small" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{u.caretaker_name || "No caretaker"}</div>
            {!isCaretaker && <div style={{ fontWeight: 600 }}>{inr(u.monthly_rent)}<span className="muted small" style={{ fontWeight: 400 }}> /month</span></div>}
          </Link>
        ))}
      </div>
    </>
  );
}

// Units page doesn't need payments; load only the current month's to keep it light.
function monthNone() {
  return "1900-01-01";
}
