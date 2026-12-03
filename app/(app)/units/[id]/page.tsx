import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getMe } from "@/lib/me";
import { daysLate, inr, initials, monthStart, status, type Payment, type Tenant, type Unit } from "@/lib/rent";
import { addTenant, deletePayment, deleteUnit, moveOut, recordPayment, updateUnit } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function UnitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabase();
  const [{ data: unit }, { data: tenants }, { data: payments }] = await Promise.all([
    sb.from("units").select("*").eq("id", id).maybeSingle<Unit>(),
    sb.from("tenants").select("*").eq("unit_id", id).order("start_date", { ascending: false }),
    sb.from("payments").select("*").eq("unit_id", id).order("month", { ascending: false }).order("paid_on", { ascending: false }),
  ]);
  if (!unit) notFound();

  const all = (tenants ?? []) as Tenant[];
  const tenant = all.find((t) => !t.end_date);
  const past = all.filter((t) => t.end_date);
  const pays = ((payments ?? []) as Payment[]).filter((p) => !tenant || p.tenant_id === tenant.id);
  const month = monthStart();
  const paidNow = pays.filter((p) => p.month === month).reduce((s, p) => s + Number(p.amount), 0);
  const rent = Number(unit.monthly_rent);
  const st = tenant ? status(rent, paidNow, tenant.due_day, month) : null;
  const ym = month.slice(0, 7);
  const today = new Date().toISOString().slice(0, 10);
  const me = await getMe();
  const { data: caretakers } = me.isCaretaker ? { data: [] } : await sb.from("profiles").select("id, full_name").eq("role", "caretaker");

  if (me.isCaretaker) {
    return (
      <>
        <div className="between">
          <Link href="/units" className="iconbtn" aria-label="Back">‹</Link>
          <div style={{ fontWeight: 600 }}>{unit.name}</div>
          <span className={`pill ${tenant ? "Occupied" : "Vacant"}`}>{tenant ? "Occupied" : "Vacant"}</span>
        </div>
        {unit.address && <div className="card"><div className="muted small">Address</div>{unit.address}</div>}
        {tenant ? (
          <>
            <div className="card row" style={{ gap: 14 }}>
              <div className="avatar" style={{ width: 56, height: 56, borderRadius: 18, fontSize: 20 }}>{initials(tenant.name)}</div>
              <div className="grow">
                <div className="mid" style={{ fontSize: 20 }}>{tenant.name}</div>
                <div className="muted small">Since {new Date(tenant.start_date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })} · Rent due {tenant.due_day}th</div>
              </div>
            </div>
            <div className="card between">
              <span>This month’s rent</span>
              <span className={`pill ${st}`}>{st}{st === "Overdue" ? ` · ${daysLate(tenant.due_day, month)} days` : ""}</span>
            </div>
            {tenant.phone && <a className="btn block" href={`tel:${tenant.phone}`}>Call {tenant.phone}</a>}
          </>
        ) : (
          <div className="card empty">No tenant in this unit.</div>
        )}
      </>
    );
  }

  return (
    <>
      <div className="between">
        <Link href="/units" className="iconbtn" aria-label="Back">‹</Link>
        <div style={{ fontWeight: 600 }}>{unit.name}</div>
        <span className={`pill ${tenant ? "Occupied" : "Vacant"}`}>{tenant ? "Occupied" : "Vacant"}</span>
      </div>

      {(unit.caretaker_name || unit.caretaker_phone || unit.address) && (
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {unit.address && <div><div className="muted small">Address</div>{unit.address}</div>}
          {(unit.caretaker_name || unit.caretaker_phone) && (
            <div className="between">
              <div><div className="muted small">Caretaker</div>{unit.caretaker_name ?? "—"}</div>
              {unit.caretaker_phone && <a className="btn ghost" href={`tel:${unit.caretaker_phone}`}>Call {unit.caretaker_phone}</a>}
            </div>
          )}
        </div>
      )}

      {tenant ? (
        <>
          <div className="row" style={{ gap: 14 }}>
            <div className="avatar" style={{ width: 64, height: 64, borderRadius: 22, fontSize: 22 }}>{initials(tenant.name)}</div>
            <div>
              <div className="mid">{tenant.name}</div>
              <div className="muted">
                {tenant.phone ? <a href={`tel:${tenant.phone}`}>{tenant.phone}</a> : "No phone"} · Since{" "}
                {new Date(tenant.start_date).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
              </div>
            </div>
          </div>

          <div className="card grid3" style={{ textAlign: "center" }}>
            <div><div className="muted small">Rent</div><div style={{ fontWeight: 600, marginTop: 4 }}>{inr(rent)}</div></div>
            <div><div className="muted small">Deposit</div><div style={{ fontWeight: 600, marginTop: 4 }}>{inr(tenant.deposit)}</div></div>
            <div><div className="muted small">Due on</div><div style={{ fontWeight: 600, marginTop: 4 }}>{tenant.due_day}th</div></div>
          </div>

          {st !== "Paid" ? (
            <div className={`card between ${st === "Overdue" ? "warn" : ""}`}>
              <div>
                <div className="small" style={{ color: st === "Overdue" ? "#f0cdb2" : "var(--muted)" }}>
                  This month {st === "Overdue" ? `· ${daysLate(tenant.due_day, month)} days late` : "pending"}
                </div>
                <div className="mid" style={{ color: st === "Overdue" ? "var(--warn)" : undefined }}>{inr(rent - paidNow)}</div>
              </div>
              {tenant.phone && (
                <a className="btn ghost" target="_blank" rel="noreferrer"
                  href={`https://wa.me/${tenant.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}?text=${encodeURIComponent(`Hi ${tenant.name}, a reminder that rent of ${inr(rent - paidNow)} for ${unit.name} is due. Thank you!`)}`}>
                  WhatsApp reminder
                </a>
              )}
            </div>
          ) : (
            <div className="card good between"><span>This month’s rent is paid</span><span className="pill Paid">Paid</span></div>
          )}

          <details className="card" open={st !== "Paid"}>
            <summary className="between"><h2>Record payment</h2><span className="muted">＋</span></summary>
            <form action={recordPayment} className="stack" style={{ marginTop: 12 }}>
              <input type="hidden" name="tenant_id" value={tenant.id} />
              <input type="hidden" name="unit_id" value={unit.id} />
              <div className="grid2">
                <label className="f">For month<input name="month" type="month" defaultValue={ym} required /></label>
                <label className="f">Amount (₹)<input name="amount" type="number" min="1" defaultValue={Math.max(rent - paidNow, 0) || rent} required inputMode="numeric" /></label>
                <label className="f">Method<select name="method"><option>UPI</option><option>Cash</option><option>Bank</option></select></label>
                <label className="f">Paid on<input name="paid_on" type="date" defaultValue={today} /></label>
              </div>
              <button className="btn block">Save payment</button>
            </form>
          </details>

          <h2>Payment history</h2>
          {pays.length === 0 ? <div className="card muted">No payments yet.</div> : (
            <div className="card list" style={{ padding: 0 }}>
              {pays.slice(0, 24).map((p) => (
                <div key={p.id} className="between">
                  <span>{new Date(p.month).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>
                  <span className="row" style={{ gap: 8 }}>
                    <span style={{ color: "var(--accent)" }}>{inr(p.amount)} · {p.method}</span>
                    <form action={deletePayment}><input type="hidden" name="id" value={p.id} />
                      <button className="iconbtn" aria-label="Delete payment" style={{ width: 32, height: 32 }}>×</button>
                    </form>
                  </span>
                </div>
              ))}
            </div>
          )}

          {tenant.notes && <div className="card"><div className="muted small">Notes</div>{tenant.notes}</div>}

          <details className="card">
            <summary className="between"><h2>Move out</h2><span className="muted">＋</span></summary>
            <form action={moveOut} className="stack" style={{ marginTop: 12 }}>
              <input type="hidden" name="tenant_id" value={tenant.id} />
              <input type="hidden" name="unit_id" value={unit.id} />
              <label className="f">Move-out date<input name="end_date" type="date" defaultValue={today} /></label>
              <button className="btn danger">Mark as moved out</button>
            </form>
          </details>
        </>
      ) : (
        <form action={addTenant} className="card stack">
          <h2>Add tenant</h2>
          <input type="hidden" name="unit_id" value={unit.id} />
          <label className="f">Name / shop name<input name="name" required /></label>
          <label className="f">Phone<input name="phone" type="tel" inputMode="tel" placeholder="98xxxxxxxx" /></label>
          <div className="grid2">
            <label className="f">Deposit (₹)<input name="deposit" type="number" min="0" defaultValue={0} /></label>
            <label className="f">Rent due day<input name="due_day" type="number" min="1" max="28" defaultValue={5} /></label>
          </div>
          <label className="f">Start date<input name="start_date" type="date" defaultValue={today} /></label>
          <label className="f">Notes<textarea name="notes" placeholder="ID details, agreement end date…" /></label>
          <button className="btn block">Save tenant</button>
        </form>
      )}

      <details className="card">
        <summary className="between"><h2>Unit settings</h2><span className="muted">＋</span></summary>
        <form action={updateUnit} className="stack" style={{ marginTop: 12 }}>
          <input type="hidden" name="id" value={unit.id} />
          <label className="f">Room / shop number<input name="name" defaultValue={unit.name} required /></label>
          <label className="f">Caretaker login (can view this unit)
            <select name="caretaker_id" defaultValue={unit.caretaker_id ?? ""}>
              <option value="">None</option>
              {(caretakers ?? []).map((c: { id: string; full_name: string | null }) => <option key={c.id} value={c.id}>{c.full_name ?? "Caretaker"}</option>)}
            </select>
          </label>
          <label className="f">Caretaker name<input name="caretaker_name" defaultValue={unit.caretaker_name ?? ""} /></label>
          <label className="f">Caretaker phone<input name="caretaker_phone" type="tel" defaultValue={unit.caretaker_phone ?? ""} /></label>
          <label className="f">Address<textarea name="address" defaultValue={unit.address ?? ""} /></label>
          <label className="f">Monthly rent (₹)<input name="monthly_rent" type="number" min="0" defaultValue={rent} required /></label>
          <button className="btn">Update</button>
        </form>
        <form action={deleteUnit} style={{ marginTop: 10 }}>
          <input type="hidden" name="id" value={unit.id} />
          <button className="btn danger">Delete unit and its history</button>
        </form>
      </details>

      {past.length > 0 && (
        <>
          <h2>Past tenants</h2>
          <div className="card list" style={{ padding: 0 }}>
            {past.map((t) => (
              <div key={t.id} className="between"><span>{t.name}</span><span className="muted small">{t.start_date} → {t.end_date}</span></div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
