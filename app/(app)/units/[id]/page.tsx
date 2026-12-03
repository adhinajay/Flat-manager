import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getMe } from "@/lib/me";
import { START_MONTH, initials, inr, ledger, monthLabel, monthStart, shiftMonth, type Payment, type Unit } from "@/lib/rent";
import RentRow from "../../RentRow";

export const dynamic = "force-dynamic";

export default async function UnitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabase();
  const [{ data: unit }, { data: payments }, me] = await Promise.all([
    sb.from("units").select("*").eq("id", id).maybeSingle<Unit>(),
    sb.from("payments").select("*").eq("unit_id", id),
    getMe(),
  ]);
  if (!unit) notFound();
  const owner = !me.isCaretaker;
  const pays = (payments ?? []) as Payment[];

  // Months from START_MONTH up to this month (newest first, max 12)
  const thisMonth = monthStart();
  const months = Array.from({ length: 12 }, (_, i) => shiftMonth(thisMonth, -i) + "-01").filter((m) => m >= START_MONTH);
  const history = unit.occupied ? months.map((m) => ({ m, r: ledger([unit], [], pays, m)[0] })) : [];

  return (
    <>
      <div className="between">
        <Link href={owner ? "/units" : "/"} className="iconbtn" aria-label="Back">‹</Link>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 600 }}>{unit.name} <span className={`pill ${unit.occupied ? "Occupied" : "Vacant"}`} style={{ marginLeft: 6 }}>{unit.occupied ? "Occupied" : "Vacant"}</span></div>
          <div className="muted small" style={{ textTransform: "capitalize" }}>{unit.kind}{owner ? ` · ${inr(unit.monthly_rent)}/month` : ""}</div>
        </div>
        {owner ? <Link href={`/units/${unit.id}/edit`} className="btn ghost" style={{ minHeight: 40, padding: "0 14px" }}>Edit</Link> : <span style={{ width: 44 }} />}
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="row" style={{ gap: 14 }}>
          <div className="avatar" style={{ width: 52, height: 52, borderRadius: 18, fontSize: 18 }}>{unit.caretaker_name ? initials(unit.caretaker_name) : "–"}</div>
          <div className="grow">
            <div className="muted small">Tenant</div>
            <div style={{ fontWeight: 600, fontSize: 17 }}>{unit.caretaker_name || "Not added"}</div>
            {unit.caretaker_phone && <div className="muted small">{unit.caretaker_phone}</div>}
          </div>
          {unit.caretaker_phone && <a className="iconbtn" href={`tel:${unit.caretaker_phone}`} aria-label={`Call ${unit.caretaker_phone}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
          </a>}
        </div>
        {unit.address && <div><div className="muted small">Address</div>{unit.address}</div>}
        {owner && !unit.caretaker_name && <Link href={`/units/${unit.id}/edit`} className="small">+ Add tenant details</Link>}
      </div>

      {unit.occupied ? (
        <>
          <h2 style={{ marginTop: 4 }}>Monthly rent</h2>
          {history.map(({ m, r }) => r && (
            <div key={m}>
              <div className="muted small" style={{ margin: "0 0 6px 4px" }}>{monthLabel(m)}</div>
              <RentRow r={r} month={m} canEdit={owner} showAmount={owner} />
            </div>
          ))}
        </>
      ) : (
        <div className="card muted">This unit is vacant, so no rent is tracked.{owner && <> Change it in <Link href={`/units/${unit.id}/edit`}>Edit</Link>.</>}</div>
      )}
    </>
  );
}
