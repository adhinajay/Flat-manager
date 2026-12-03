import { supabase } from "./supabase";
import type { Payment, Tenant, Unit } from "./rent";

/** Loads everything for the logged-in owner. Fine for a few hundred units. */
export async function loadAll(month?: string) {
  const sb = await supabase();
  const [u, t, p] = await Promise.all([
    sb.from("units").select("*").order("name"),
    sb.from("tenants").select("*"),
    month ? sb.from("payments").select("*").eq("month", month) : sb.from("payments").select("*"),
  ]);
  const err = u.error || t.error || p.error;
  if (err) throw new Error(err.message);
  return { units: (u.data ?? []) as Unit[], tenants: (t.data ?? []) as Tenant[], payments: (p.data ?? []) as Payment[] };
}
