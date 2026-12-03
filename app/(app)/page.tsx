import Link from "next/link";
import { loadAll } from "@/lib/data";
import { getMe } from "@/lib/me";
import { daysLate, inr, initials, ledger, monthLabel, monthStart } from "@/lib/rent";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const month = monthStart();
  const { units, tenants, payments } = await loadAll(month);
  const rows = ledger(units, tenants, payments, month);
  const expected = rows.reduce((s, r) => s + r.rent, 0);
  const collected = rows.reduce((s, r) => s + Math.min(r.paid, r.rent), 0);
  const occupied = new Set(tenants.filter((t) => !t.end_date).map((t) => t.unit_id));
  const overdue = rows.filter((r) => r.status === "Overdue");
  const pct = expected ? Math.round((collected / expected) * 100) : 0;
  const hour = new Date().getHours();
  const me = await getMe();

  if (me.isCaretaker) {
    const byUnit = new Map(rows.map((r) => [r.unit.id, r]));
    return (
      <>
        <div>
          <div className="muted">Hello, {me.name}</div>
          <h1>Your units</h1>
        </div>
        <div className="grid3">
          <div className="card"><div className="mid">{units.length}</div><div className="muted small">Units</div></div>
          <div className="card"><div className="mid">{occupied.size}</div><div className="muted small">Occupied</div></div>
          <div className="card"><div className="mid">{overdue.length}</div><div className="muted small">Overdue</div></div>
        </div>
        {units.length === 0 && <div className="card empty">No units assigned to you yet.</div>}
        {units.map((u) => {
          const r = byUnit.get(u.id);
          return (
            <Link key={u.id} href={`/units/${u.id}`} className="card row" style={{ color: "inherit" }}>
              <div className="tag">{u.name}</div>
              <div className="grow">
                <div style={{ fontWeight: 500 }}>{r?.tenant.name ?? "Vacant"}</div>
                <div className="muted small">{r?.tenant.phone ?? u.kind}</div>
              </div>
              {r ? <span className={`pill ${r.status}`}>{r.status}</span> : <span className="pill Vacant">Vacant</span>}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <>
      <div>
        <div className="muted">Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}</div>
        <h1>{monthLabel(month)} overview</h1>
      </div>

      <section className="hero">
        <div className="muted">Rent collected this month</div>
        <div className="row" style={{ alignItems: "baseline", gap: 8 }}>
          <span className="big">{inr(collected)}</span><span className="muted">of {inr(expected)}</span>
        </div>
        <div className="bar"><div style={{ width: `${pct}%` }} /></div>
        <Link href="/rent" className="btn" style={{ alignSelf: "flex-start" }}>View rent ledger →</Link>
      </section>

      <div className="grid3">
        <div className="card"><div className="mid">{occupied.size}</div><div className="muted small">Occupied</div></div>
        <div className="card"><div className="mid">{units.length - occupied.size}</div><div className="muted small">Vacant</div></div>
        <div className="card"><div className="mid">{overdue.length}</div><div className="muted small">Overdue</div></div>
      </div>

      {units.length === 0 ? (
        <div className="card empty">
          <p>No units yet. Add your rooms and shops to get started.</p>
          <Link href="/units/new" className="btn">+ Add first unit</Link>
        </div>
      ) : (
        <>
          <div className="between"><h2>Overdue rent</h2><Link href="/rent" className="small">View all</Link></div>
          {overdue.length === 0 && <div className="card muted">Nobody is late this month.</div>}
          {overdue.map((r) => (
            <Link key={r.tenant.id} href={`/units/${r.unit.id}`} className="card row" style={{ color: "inherit" }}>
              <div className="avatar">{initials(r.tenant.name)}</div>
              <div className="grow">
                <div style={{ fontWeight: 500 }}>{r.tenant.name}</div>
                <div className="muted small">{r.unit.name} · {daysLate(r.tenant.due_day, month)} days late</div>
              </div>
              <div style={{ fontWeight: 600 }}>{inr(r.rent - r.paid)}</div>
            </Link>
          ))}
        </>
      )}
    </>
  );
}
