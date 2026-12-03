import Link from "next/link";
import { togglePaid } from "../actions";
import { daysLate, inr, type ledger } from "@/lib/rent";

type Row = ReturnType<typeof ledger>[number];

export default function RentRow({ r, month, canEdit, showAmount = true }: { r: Row; month: string; canEdit: boolean; showAmount?: boolean }) {
  const paid = r.status === "Paid";
  const note = paid && r.payment
    ? `Paid ${new Date(r.payment.paid_on).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
    : r.status === "Overdue" ? `${daysLate(r.dueDay, month)} days late` : `Due on ${r.dueDay}th`;
  return (
    <div className="card row" style={{ padding: 12 }}>
      <Link href={`/units/${r.unit.id}`} className="row grow" style={{ color: "inherit" }}>
        <div className="tag">{r.unit.name}</div>
        <div className="grow">
          <div style={{ fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.tenant?.name ?? (r.unit.kind === "shop" ? "Shop" : "Room")}</div>
          <div className="muted small">{showAmount ? `${inr(r.rent)} · ` : ""}{note}</div>
        </div>
      </Link>
      {canEdit ? (
        <form action={togglePaid}>
          <input type="hidden" name="unit_id" value={r.unit.id} />
          <input type="hidden" name="month" value={month} />
          <input type="hidden" name="tenant_id" value={r.tenant?.id ?? ""} />
          <input type="hidden" name="amount" value={r.rent} />
          <input type="hidden" name="paid" value={paid ? "yes" : "no"} />
          {paid
            ? <button className="paidbtn on" title="Tap to mark as not paid">✓ Paid</button>
            : <button className="paidbtn" title="Mark rent as paid">Mark paid</button>}
        </form>
      ) : (
        <span className={`pill ${r.status}`}>{r.status}</span>
      )}
    </div>
  );
}
