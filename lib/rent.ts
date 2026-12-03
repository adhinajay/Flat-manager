export type Unit = {
  id: string; name: string; kind: "room" | "shop"; monthly_rent: number;
  caretaker_name: string | null; caretaker_phone: string | null; address: string | null; caretaker_id: string | null; occupied: boolean;
};
export type Tenant = {
  id: string; unit_id: string; name: string; phone: string | null; deposit: number;
  due_day: number; start_date: string; end_date: string | null; notes: string | null;
};
export type Payment = {
  id: string; tenant_id: string | null; unit_id: string; month: string; amount: number; method: string; paid_on: string;
};
export type Status = "Paid" | "Due" | "Overdue";

/** Rent tracking starts from this month. Earlier months are never shown. */
export const START_MONTH = "2026-12-01";

export const inr = (n: number) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

/** "2026-12" -> "2026-12-01"; empty -> current month */
export function monthStart(ym?: string) {
  const d = ym && /^\d{4}-\d{2}$/.test(ym) ? new Date(ym + "-01T00:00:00") : new Date();
  const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
  return m < START_MONTH ? START_MONTH : m;
}

export function shiftMonth(month: string, by: number) {
  const d = new Date(month + "T00:00:00");
  d.setMonth(d.getMonth() + by);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export const monthLabel = (month: string) =>
  new Date(month + "T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" });

export function status(paid: boolean, dueDay: number, month: string): Status {
  if (paid) return "Paid";
  const due = new Date(month + "T00:00:00");
  due.setDate(dueDay);
  return new Date() > new Date(due.getTime() + 86400000) ? "Overdue" : "Due";
}

export function daysLate(dueDay: number, month: string) {
  const due = new Date(month + "T00:00:00");
  due.setDate(dueDay);
  return Math.max(0, Math.floor((Date.now() - due.getTime()) / 86400000));
}

export const initials = (s: string) =>
  s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

/** One rent row per OCCUPIED unit for the month. Paid = a payment exists for that unit + month. */
export function ledger(units: Unit[], tenants: Tenant[], payments: Payment[], month: string) {
  return units
    .filter((u) => u.occupied)
    .map((unit) => {
      const tenant = tenants.find((t) => t.unit_id === unit.id && !t.end_date) ?? null;
      const pay = payments.find((p) => p.unit_id === unit.id && p.month === month) ?? null;
      const dueDay = tenant?.due_day ?? 5;
      return { unit, tenant, payment: pay, rent: Number(unit.monthly_rent), dueDay, status: status(!!pay, dueDay, month) };
    })
    .sort((a, b) => a.unit.name.localeCompare(b.unit.name, undefined, { numeric: true }));
}
