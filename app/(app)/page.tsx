import Link from "next/link";
import { loadAll } from "@/lib/data";
import { getMe } from "@/lib/me";
import { inr, ledger, monthLabel, monthStart } from "@/lib/rent";
import RentRow from "./RentRow";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const month = monthStart();
  const me = await getMe();
  const { units, tenants, payments } = await loadAll(month);
  const rows = ledger(units, tenants, payments, month);
  const due = rows.filter((r) => r.status !== "Paid");
  const paid = rows.filter((r) => r.status === "Paid");
  const occupied = units.filter((u) => u.occupied).length;
  const expected = rows.reduce((s, r) => s + r.rent, 0);
  const collected = paid.reduce((s, r) => s + r.rent, 0);
  const pct = expected ? Math.round((collected / expected) * 100) : 0;
  const hour = new Date().getHours();
  const owner = !me.isCaretaker;

  return (
    <>
      <div>
        <div className="muted">Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, {me.name}</div>
        <h1>{owner ? `${monthLabel(month)} overview` : "Your units"}</h1>
      </div>

      {owner && (
        <section className="hero">
          <div className="muted">Rent collected this month</div>
          <div className="row" style={{ alignItems: "baseline", gap: 8 }}>
            <span className="big">{inr(collected)}</span><span className="muted">of {inr(expected)}</span>
          </div>
          <div className="bar"><div style={{ width: `${pct}%` }} /></div>
          <Link href="/rent" className="btn" style={{ alignSelf: "flex-start" }}>View rent ledger →</Link>
        </section>
      )}

      <div className="grid3">
        <div className="card"><div className="mid">{occupied}</div><div className="muted small">Occupied</div></div>
        <div className="card"><div className="mid">{units.length - occupied}</div><div className="muted small">Vacant</div></div>
        <div className="card"><div className="mid">{due.length}</div><div className="muted small">Rent due</div></div>
      </div>

      {units.length === 0 ? (
        <div className="card empty">
          {owner ? <><p>No units yet. Add your rooms and shops to get started.</p><Link href="/units/new" className="btn">+ Add first unit</Link></> : "No units assigned to you yet."}
        </div>
      ) : (
        <>
          <div className="section-title"><h2>Rent due · {monthLabel(month)}</h2>{owner && <Link href="/rent" className="small">All months</Link>}</div>
          {due.length === 0 ? <div className="card muted">All rent for this month is paid.</div>
            : due.map((r) => <RentRow key={r.unit.id} r={r} month={month} canEdit={owner} showAmount={owner} />)}

          {paid.length > 0 && <>
            <div className="section-title"><h2>Paid</h2><span className="muted small">{paid.length}</span></div>
            {paid.map((r) => <RentRow key={r.unit.id} r={r} month={month} canEdit={owner} showAmount={owner} />)}
          </>}
        </>
      )}
    </>
  );
}
