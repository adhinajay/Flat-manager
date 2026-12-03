import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/me";
import PrintButton from "../PrintButton";
import { loadAll } from "@/lib/data";
import { START_MONTH, inr, ledger, monthLabel, monthStart, shiftMonth } from "@/lib/rent";

export const dynamic = "force-dynamic";

export default async function Report({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  if ((await getMe()).isCaretaker) redirect("/");
  const { m } = await searchParams;
  const month = monthStart(m);
  const { units, tenants, payments } = await loadAll();
  const rows = ledger(units, tenants, payments, month);
  const paid = rows.filter((r) => r.status === "Paid");
  const unpaid = rows.filter((r) => r.status !== "Paid");
  const sum = (xs: typeof rows) => xs.reduce((s, r) => s + r.rent, 0);

  // Summary of every month since the start
  const thisMonth = monthStart();
  const all: string[] = [];
  for (let x = START_MONTH; x <= thisMonth; x = shiftMonth(x, 1) + "-01") all.push(x);
  const summary = all.reverse().map((mm) => {
    const r = ledger(units, tenants, payments, mm);
    const p = r.filter((x) => x.status === "Paid");
    return { mm, paid: sum(p), unpaid: sum(r) - sum(p), pc: p.length, uc: r.length - p.length };
  });

  const Table = ({ list, kind }: { list: typeof rows; kind: "Paid" | "Unpaid" }) => (
    <div className="card list" style={{ padding: 0 }}>
      {list.length === 0 && <div className="muted">None</div>}
      {list.map((r) => (
        <div key={r.unit.id} className="between">
          <span><b>{r.unit.name}</b> <span className="muted small">{r.unit.caretaker_name ?? ""}</span></span>
          <span className="row" style={{ gap: 8 }}>
            <span>{inr(r.rent)}</span>
            <span className={`pill ${kind === "Paid" ? "Paid" : r.status}`}>{kind === "Paid" ? "Paid" : r.status}</span>
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="between">
        <div className="row"><Link href="/rent" className="iconbtn" aria-label="Back">‹</Link><h1>Monthly report</h1></div>
        <PrintButton />
      </div>

      <div className="chips noprint">
        {summary.map((s) => (
          <Link key={s.mm} href={`/report?m=${s.mm.slice(0, 7)}`} className={`chip ${s.mm === month ? "on" : ""}`}>{monthLabel(s.mm)}</Link>
        ))}
      </div>

      <div className="grid2">
        <div className="card good"><div className="small" style={{ color: "var(--accent)" }}>Paid · {paid.length}</div><div className="mid">{inr(sum(paid))}</div></div>
        <div className="card warn"><div className="small" style={{ color: "#f0cdb2" }}>Unpaid · {unpaid.length}</div><div className="mid" style={{ color: "var(--warn)" }}>{inr(sum(unpaid))}</div></div>
      </div>

      <h2>Unpaid · {monthLabel(month)}</h2>
      <Table list={unpaid} kind="Unpaid" />
      <h2>Paid · {monthLabel(month)}</h2>
      <Table list={paid} kind="Paid" />

      <h2>All months</h2>
      <div className="card list" style={{ padding: 0 }}>
        {summary.map((s) => (
          <Link key={s.mm} href={`/report?m=${s.mm.slice(0, 7)}`} className="between" style={{ color: "inherit" }}>
            <span>{monthLabel(s.mm)}</span>
            <span className="small"><span style={{ color: "var(--accent)" }}>{inr(s.paid)} paid ({s.pc})</span> · <span style={{ color: "var(--warn)" }}>{inr(s.unpaid)} unpaid ({s.uc})</span></span>
          </Link>
        ))}
      </div>
    </>
  );
}
