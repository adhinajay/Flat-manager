import Link from "next/link";
import { loadAll } from "@/lib/data";
import { getMe } from "@/lib/me";
import { supabase } from "@/lib/supabase";
import { START_MONTH, inr, ledger, monthLabel, monthStart, shiftMonth } from "@/lib/rent";
import RentRow from "./RentRow";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const month = monthStart();
  const me = await getMe();
  if (me.isCaretaker) return <TenantHome name={me.name} />;

  const { units, tenants, payments } = await loadAll(month);
  const rows = ledger(units, tenants, payments, month);
  const due = rows.filter((r) => r.status !== "Paid");
  const paid = rows.filter((r) => r.status === "Paid");
  const occupied = units.filter((u) => u.occupied).length;
  const expected = rows.reduce((s, r) => s + r.rent, 0);
  const collected = paid.reduce((s, r) => s + r.rent, 0);
  const pct = expected ? Math.round((collected / expected) * 100) : 0;
  const hour = new Date().getHours();

  return (
    <>
      <div>
        <div className="muted">Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, {me.name}</div>
        <h1>{monthLabel(month)} overview</h1>
      </div>

      <section className="hero">
        <div className="muted">Rent collected this month</div>
        <div className="row" style={{ alignItems: "baseline", gap: 8 }}>
          <span className="big">{inr(collected)}</span><span className="muted">of {inr(expected)}</span>
        </div>
        <div className="bar"><div style={{ width: `${pct}%` }} /></div>
        <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
          <Link href="/rent" className="btn">Rent ledger →</Link>
          <Link href="/report" className="btn ghost">Monthly report</Link>
        </div>
      </section>

      <div className="grid3">
        <Link href="/units?f=occupied" className="card tile"><div className="mid">{occupied}</div><div className="muted small">Occupied ›</div></Link>
        <Link href="/units?f=vacant" className="card tile"><div className="mid">{units.length - occupied}</div><div className="muted small">Vacant ›</div></Link>
        <Link href="/rent#due" className="card tile"><div className="mid">{due.length}</div><div className="muted small">Rent due ›</div></Link>
      </div>

      {units.length === 0 ? (
        <div className="card empty"><p>No units yet. Add your rooms and shops to get started.</p><Link href="/units/new" className="btn">+ Add first unit</Link></div>
      ) : (
        <>
          <div className="section-title"><h2>Rent due · {monthLabel(month)}</h2><Link href="/rent" className="small">All months</Link></div>
          {due.length === 0 ? <div className="card muted">All rent for this month is paid.</div>
            : due.map((r) => <RentRow key={r.unit.id} r={r} month={month} canEdit />)}
          {paid.length > 0 && <>
            <div className="section-title"><h2>Paid</h2><span className="muted small">{paid.length}</span></div>
            {paid.map((r) => <RentRow key={r.unit.id} r={r} month={month} canEdit />)}
          </>}
        </>
      )}
    </>
  );
}

/** What a tenant sees: only their own shop/room and its rent. */
async function TenantHome({ name }: { name: string }) {
  const sb = await supabase();
  const [{ data: units }, { data: payments }] = await Promise.all([
    sb.from("units").select("*").order("name"),
    sb.from("payments").select("*"),
  ]);
  const thisMonth = monthStart();
  const months = Array.from({ length: 24 }, (_, i) => shiftMonth(thisMonth, -i) + "-01").filter((m) => m >= START_MONTH);

  return (
    <>
      <div>
        <div className="muted">Hello, {name}</div>
        <h1>{(units ?? []).length > 1 ? "Your shops" : "Your shop"}</h1>
      </div>
      {(units ?? []).length === 0 && <div className="card empty">Your shop isn’t linked yet. Please contact the owner.</div>}
      {(units ?? []).map((u) => {
        const rows = months.map((m) => ({ m, r: ledger([{ ...u, occupied: true }], [], payments ?? [], m)[0] }));
        const unpaid = rows.filter((x) => x.r.status !== "Paid");
        return (
          <div key={u.id} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <section className="hero">
              <div className="between">
                <div>
                  <div className="muted small" style={{ textTransform: "capitalize" }}>{u.kind}</div>
                  <div className="big" style={{ fontSize: 30 }}>{u.name}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="muted small">Monthly rent</div>
                  <div className="mid">{inr(u.monthly_rent)}</div>
                </div>
              </div>
              {u.address && <div className="muted small">{u.address}</div>}
              <div className={`card ${unpaid.length ? "warn" : "good"}`} style={{ padding: 12 }}>
                {unpaid.length
                  ? <>Rent pending: <b>{inr(unpaid.length * Number(u.monthly_rent))}</b> ({unpaid.map((x) => monthLabel(x.m)).join(", ")})</>
                  : "All rent paid. Thank you!"}
              </div>
              <Link href="/complaints" className="btn" style={{ alignSelf: "flex-start" }}>Raise a complaint</Link>
            </section>
            <h2>Rent history</h2>
            {rows.map(({ m, r }) => (
              <div key={m} className="card between">
                <div>
                  <div style={{ fontWeight: 500 }}>{monthLabel(m)}</div>
                  <div className="muted small">{r.payment ? `Paid on ${new Date(r.payment.paid_on).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : `Due on ${r.dueDay}th`}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 600 }}>{inr(r.rent)}</div>
                  <span className={`pill ${r.status}`}>{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}
