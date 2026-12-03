import Link from "next/link";
import { redirect } from "next/navigation";
import { loadAll } from "@/lib/data";
import { getMe } from "@/lib/me";
import { START_MONTH, inr, ledger, monthLabel, monthStart, shiftMonth } from "@/lib/rent";
import RentRow from "../RentRow";

export const dynamic = "force-dynamic";

export default async function Rent({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  if ((await getMe()).isCaretaker) redirect("/");
  const { m } = await searchParams;
  const month = monthStart(m);
  const { units, tenants, payments } = await loadAll(month);
  const rows = ledger(units, tenants, payments, month);
  const due = rows.filter((r) => r.status !== "Paid");
  const paid = rows.filter((r) => r.status === "Paid");
  const collected = paid.reduce((s, r) => s + r.rent, 0);
  const pending = due.reduce((s, r) => s + r.rent, 0);

  return (
    <>
      <div className="between">
        <div><h1>Rent</h1><Link href="/report" className="small">Monthly report →</Link></div>
        <div className="row" style={{ gap: 0, border: "1px solid var(--line)", borderRadius: 999, background: "var(--card)" }}>
          {month > START_MONTH
            ? <Link href={`/rent?m=${shiftMonth(month, -1)}`} className="iconbtn" style={{ border: "none", background: "none" }} aria-label="Previous month">‹</Link>
            : <span className="iconbtn" style={{ border: "none", background: "none", opacity: 0.3 }} aria-hidden="true">‹</span>}
          <span className="small" style={{ minWidth: 70, textAlign: "center" }}>{monthLabel(month)}</span>
          <Link href={`/rent?m=${shiftMonth(month, 1)}`} className="iconbtn" style={{ border: "none", background: "none" }} aria-label="Next month">›</Link>
        </div>
      </div>

      <div className="grid2">
        <div className="card good"><div className="small" style={{ color: "var(--accent)" }}>Collected</div><div className="mid">{inr(collected)}</div></div>
        <div className="card warn"><div className="small" style={{ color: "#f0cdb2" }}>Rent due</div><div className="mid" style={{ color: "var(--warn)" }}>{inr(pending)}</div></div>
      </div>

      {rows.length === 0 && <div className="card empty">No occupied units. Mark units as Occupied to track rent.</div>}

      {due.length > 0 && <>
        <div className="section-title" id="due"><h2>Rent due</h2><span className="muted small">{due.length}</span></div>
        {due.map((r) => <RentRow key={r.unit.id} r={r} month={month} canEdit />)}
      </>}
      {paid.length > 0 && <>
        <div className="section-title"><h2>Paid</h2><span className="muted small">{paid.length}</span></div>
        {paid.map((r) => <RentRow key={r.unit.id} r={r} month={month} canEdit />)}
      </>}
    </>
  );
}
