import { redirect } from "next/navigation";
import { getMe } from "@/lib/me";
import Link from "next/link";
import { loadAll } from "@/lib/data";
import { inr, ledger, monthLabel, monthStart, shiftMonth } from "@/lib/rent";

export const dynamic = "force-dynamic";

export default async function Rent({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  if ((await getMe()).isCaretaker) redirect("/");
  const { m } = await searchParams;
  const month = monthStart(m);
  const { units, tenants, payments } = await loadAll(month);
  const rows = ledger(units, tenants, payments, month);
  const collected = rows.reduce((s, r) => s + Math.min(r.paid, r.rent), 0);
  const pending = rows.reduce((s, r) => s + Math.max(r.rent - r.paid, 0), 0);

  return (
    <>
      <div className="between">
        <h1>Rent ledger</h1>
        <div className="row" style={{ gap: 0, border: "1px solid var(--line)", borderRadius: 999, background: "var(--card)" }}>
          <Link href={`/rent?m=${shiftMonth(month, -1)}`} className="iconbtn" style={{ border: "none", background: "none" }} aria-label="Previous month">‹</Link>
          <span className="small">{monthLabel(month)}</span>
          <Link href={`/rent?m=${shiftMonth(month, 1)}`} className="iconbtn" style={{ border: "none", background: "none" }} aria-label="Next month">›</Link>
        </div>
      </div>

      <div className="grid2">
        <div className="card good"><div className="small" style={{ color: "var(--accent)" }}>Collected</div><div className="mid">{inr(collected)}</div></div>
        <div className="card warn"><div className="small" style={{ color: "#f0cdb2" }}>Pending</div><div className="mid" style={{ color: "var(--warn)" }}>{inr(pending)}</div></div>
      </div>

      {rows.length === 0 && <div className="card empty">No tenants for this month.</div>}

      {rows.map((r) => {
        const last = payments.filter((p) => p.tenant_id === r.tenant.id).sort((a, b) => b.paid_on.localeCompare(a.paid_on))[0];
        const note = r.status === "Paid" && last
          ? `Paid ${new Date(last.paid_on).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · ${last.method}`
          : r.paid > 0 ? `${inr(r.paid)} paid · due ${r.tenant.due_day}th` : `Due ${r.tenant.due_day}th`;
        return (
          <Link key={r.tenant.id} href={`/units/${r.unit.id}`} className="card row" style={{ color: "inherit", padding: 12 }}>
            <div className="tag">{r.unit.name.replace(/^(room|shop)\s*/i, (x) => (/shop/i.test(x) ? "S" : ""))}</div>
            <div className="grow">
              <div style={{ fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.tenant.name}</div>
              <div className="muted small">{note}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 600 }}>{inr(r.rent)}</div>
              <span className={`pill ${r.status}`}>{r.status}</span>
            </div>
          </Link>
        );
      })}
    </>
  );
}
