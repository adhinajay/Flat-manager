export type Unit = {
  id: string; name: string; kind: "room" | "shop"; monthly_rent: number;
  caretaker_name: string | null; caretaker_phone: string | null; address: string | null; caretaker_id: string | null;
};
export type Tenant = {
  id: string; unit_id: string; name: string; phone: string | null; deposit: number;
  due_day: number; start_date: string; end_date: string | null; notes: string | null;
};
export type Payment = {
  id: string; tenant_id: string; unit_id: string; month: string; amount: number; method: string; paid_on: string;
};
export type Status = "Paid" | "Due" | "Overdue" | "Partial";

export const inr = (n: number) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

/** "2026-12" -> "2026-12-01"; empty -> current month */
export function monthStart(ym?: string) {
  const d = ym && /^\d{4}-\d{2}$/.test(ym) ? new Date(ym + "-01T00:00:00") : new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

export function shiftMonth(month: string, by: number) {
  const d = new Date(month + "T00:00:00");
  d.setMonth(d.getMonth() + by);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export const monthLabel = (month: string) =>
  new Date(month + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" });

export function status(rent: number, paid: number, dueDay: number, month: string): Status {
  if (paid >= rent && rent > 0) return "Paid";
  const due = new Date(month + "T00:00:00");
  due.setDate(dueDay);
  const late = new Date() > new Date(due.getTime() + 86400000);
  if (late) return "Overdue";
  return paid > 0 ? "Partial" : "Due";
}

export function daysLate(dueDay: number, month: string) {
  const due = new Date(month + "T00:00:00");
  due.setDate(dueDay);
  return Math.max(0, Math.floor((Date.now() - due.getTime()) / 86400000));
}

export const initials = (s: string) =>
  s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

/** Builds the rent rows for one month from active tenants. */
export function ledger(units: Unit[], tenants: Tenant[], payments: Payment[], month: string) {
  const monthEnd = shiftMonth(month, 1) + "-01";
  return tenants
    .filter((t) => t.start_date < monthEnd && (!t.end_date || t.end_date >= month))
    .map((t) => {
      const unit = units.find((u) => u.id === t.unit_id)!;
      const paid = payments.filter((p) => p.tenant_id === t.id && p.month === month).reduce((s, p) => s + Number(p.amount), 0);
      const rent = Number(unit?.monthly_rent ?? 0);
      return { tenant: t, unit, rent, paid, status: status(rent, paid, t.due_day, month) };
    })
    .filter((r) => r.unit)
    .sort((a, b) => a.unit.name.localeCompare(b.unit.name, undefined, { numeric: true }));
}
