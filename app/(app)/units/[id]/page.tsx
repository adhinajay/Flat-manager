import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getMe } from "@/lib/me";
import { initials, inr, ledger, monthLabel, monthStart, shiftMonth, type Payment, type Tenant, type Unit } from "@/lib/rent";
import { addTenant, moveOut, setOccupied } from "../../../actions";
import RentRow from "../../RentRow";

export const dynamic = "force-dynamic";

export default async function UnitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabase();
  const [{ data: unit }, { data: tenants }, { data: payments }] = await Promise.all([
    sb.from("units").select("*").eq("id", id).maybeSingle<Unit>(),
    sb.from("tenants").select("*").eq("unit_id", id).order("start_date", { ascending: false }),
    sb.from("payments").select("*").eq("unit_id", id),
  ]);
  if (!unit) notFound();
  const me = await getMe();
  const owner = !me.isCaretaker;

  const all = (tenants ?? []) as Tenant[];
  const tenant = all.find((t) => !t.end_date);
  const past = all.filter((t) => t.end_date);
  const pays = (payments ?? []) as Payment[];
  const today = new Date().toISOString().slice(0, 10);

  // Last 6 months of rent for this unit (only if occupied)
  const thisMonth = monthStart();
  const months = Array.from({ length: 6 }, (_, i) => monthStart(shiftMonth(thisMonth, -i)));
  const history = unit.occupied ? months.map((m) => ({ m, r: ledger([unit], all, pays, m)[0] })) : [];

  return (
    <>
      <div className="between">
        <Link href="/units" className="iconbtn" aria-label="Back">‹</Link>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 600 }}>{unit.name}</div>
          <div className="muted small" style={{ textTransform: "capitalize" }}>{unit.kind}{owner ? ` · ${inr(unit.monthly_rent)}/month` : ""}</div>
        </div>
        {owner ? <Link href={`/units/${unit.id}/edit`} className="btn ghost" style={{ minHeight: 40, padding: "0 14px" }}>Edit</Link>
          : <span className={`pill ${unit.occupied ? "Occupied" : "Vacant"}`}>{unit.occupied ? "Occupied" : "Vacant"}</span>}
      </div>

      {owner && (
        <form action={setOccupied} className="switch">
          <input type="hidden" name="id" value={unit.id} />
          <button name="occupied" value="yes" className={unit.occupied ? "on" : ""}>Occupied</button>
          <button name="occupied" value="no" className={!unit.occupied ? "on" : ""}>Vacant</button>
        </form>
      )}

      {(unit.address || unit.caretaker_name || unit.caretaker_phone) && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {unit.address && <div><div className="muted small">Address</div>{unit.address}</div>}
          {owner && (unit.caretaker_name || unit.caretaker_phone) && (
            <div className="between">
              <div><div className="muted small">Caretaker</div>{unit.caretaker_name ?? "—"}</div>
              {unit.caretaker_phone && <a className="btn ghost" href={`tel:${unit.caretaker_phone}`}>Call</a>}
            </div>
          )}
        </div>
      )}

      {unit.occupied && (
        <>
          <div className="section-title"><h2>Monthly rent</h2><span className="muted small">last 6 months</span></div>
          {history.map(({ m, r }) => r && (
            <div key={m}>
              <div className="muted small" style={{ margin: "0 0 6px 4px" }}>{monthLabel(m)}</div>
              <RentRow r={r} month={m} canEdit={owner} showAmount={owner} />
            </div>
          ))}
        </>
      )}

      <h2 style={{ marginTop: 6 }}>Tenant</h2>
      {tenant ? (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="row" style={{ gap: 14 }}>
            <div className="avatar" style={{ width: 52, height: 52, borderRadius: 18, fontSize: 18 }}>{initials(tenant.name)}</div>
            <div className="grow">
              <div style={{ fontWeight: 600, fontSize: 17 }}>{tenant.name}</div>
              <div className="muted small">Since {new Date(tenant.start_date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })} · Rent due {tenant.due_day}th</div>
            </div>
            {tenant.phone && <a className="iconbtn" href={`tel:${tenant.phone}`} aria-label={`Call ${tenant.phone}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
            </a>}
          </div>
          {owner && <div className="muted small">Deposit {inr(tenant.deposit)}{tenant.phone ? ` · ${tenant.phone}` : ""}</div>}
          {owner && tenant.notes && <div className="small">{tenant.notes}</div>}
          {owner && (
            <details>
              <summary className="small" style={{ color: "var(--warn)" }}>Move out tenant</summary>
              <form action={moveOut} className="stack" style={{ marginTop: 10 }}>
                <input type="hidden" name="tenant_id" value={tenant.id} />
                <input type="hidden" name="unit_id" value={unit.id} />
                <label className="f">Move-out date<input name="end_date" type="date" defaultValue={today} /></label>
                <button className="btn danger">Move out &amp; mark vacant</button>
              </form>
            </details>
          )}
        </div>
      ) : owner ? (
        <details className="card">
          <summary className="between"><span>No tenant details. Add tenant</span><span className="muted">＋</span></summary>
          <form action={addTenant} className="stack" style={{ marginTop: 12 }}>
            <input type="hidden" name="unit_id" value={unit.id} />
            <label className="f">Name / shop name<input name="name" required /></label>
            <label className="f">Phone<input name="phone" type="tel" inputMode="tel" placeholder="98xxxxxxxx" /></label>
            <div className="grid2">
              <label className="f">Deposit (₹)<input name="deposit" type="number" min="0" defaultValue={0} /></label>
              <label className="f">Rent due day<input name="due_day" type="number" min="1" max="28" defaultValue={5} /></label>
            </div>
            <label className="f">Start date<input name="start_date" type="date" defaultValue={today} /></label>
            <label className="f">Notes<textarea name="notes" /></label>
            <button className="btn block">Save tenant (marks occupied)</button>
          </form>
        </details>
      ) : <div className="card muted">No tenant details.</div>}

      {owner && past.length > 0 && (
        <>
          <h2>Past tenants</h2>
          <div className="card list" style={{ padding: 0 }}>
            {past.map((t) => <div key={t.id} className="between"><span>{t.name}</span><span className="muted small">{t.start_date} → {t.end_date}</span></div>)}
          </div>
        </>
      )}
    </>
  );
}
