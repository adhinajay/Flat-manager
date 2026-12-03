"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { admin } from "@/lib/admin";

async function ownerOnly() {
  const sb = await supabase();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error("Not signed in");
  const { data } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role === "caretaker") throw new Error("Tenants can only view");
  return sb;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => Number(str(f, k) || 0);

export async function signIn(_: unknown, f: FormData) {
  const sb = await supabase();
  const { error } = await sb.auth.signInWithPassword({ email: str(f, "email"), password: str(f, "password") });
  if (error) return { error: error.message };
  redirect("/"); // role (owner / caretaker) comes from the profiles table
}

export async function signOut() {
  const sb = await supabase();
  await sb.auth.signOut();
  redirect("/login");
}

export async function addUnit(f: FormData) {
  const sb = await ownerOnly();
  const { error } = await sb.from("units").insert({
    name: str(f, "name"), kind: str(f, "kind") === "shop" ? "shop" : "room", monthly_rent: num(f, "monthly_rent"),
    caretaker_name: str(f, "caretaker_name") || null, caretaker_phone: str(f, "caretaker_phone") || null,
    address: str(f, "address") || null,
    occupied: str(f, "occupied") === "yes",
  });
  if (error) throw new Error(error.message);
  revalidatePath("/units");
  redirect("/units");
}

export async function updateUnit(f: FormData) {
  const sb = await ownerOnly();
  const id = str(f, "id");
  const { error } = await sb.from("units").update({
    name: str(f, "name"), monthly_rent: num(f, "monthly_rent"),
    caretaker_name: str(f, "caretaker_name") || null, caretaker_phone: str(f, "caretaker_phone") || null,
    address: str(f, "address") || null,
    caretaker_id: str(f, "caretaker_id") || null,
    kind: str(f, "kind") === "shop" ? "shop" : "room",
    occupied: str(f, "occupied") === "yes",
  }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect(`/units/${id}`);
}

export async function deleteUnit(f: FormData) {
  const sb = await ownerOnly();
  const { error } = await sb.from("units").delete().eq("id", str(f, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/units");
  redirect("/units");
}

export async function addTenant(f: FormData) {
  const sb = await ownerOnly();
  const unit_id = str(f, "unit_id");
  const { error } = await sb.from("tenants").insert({
    unit_id, name: str(f, "name"), phone: str(f, "phone") || null, deposit: num(f, "deposit"),
    due_day: Math.min(28, Math.max(1, num(f, "due_day") || 5)),
    start_date: str(f, "start_date") || new Date().toISOString().slice(0, 10),
    notes: str(f, "notes") || null,
  });
  if (error) throw new Error(error.message);
  await sb.from("units").update({ occupied: true }).eq("id", unit_id);
  revalidatePath(`/units/${unit_id}`);
}

export async function moveOut(f: FormData) {
  const sb = await ownerOnly();
  const unit_id = str(f, "unit_id");
  const { error } = await sb.from("tenants")
    .update({ end_date: str(f, "end_date") || new Date().toISOString().slice(0, 10) })
    .eq("id", str(f, "tenant_id"));
  if (error) throw new Error(error.message);
  await sb.from("units").update({ occupied: false }).eq("id", unit_id);
  revalidatePath(`/units/${unit_id}`);
}

export async function recordPayment(f: FormData) {
  const sb = await ownerOnly();
  const unit_id = str(f, "unit_id");
  const { error } = await sb.from("payments").insert({
    tenant_id: str(f, "tenant_id"), unit_id, month: str(f, "month") + "-01",
    amount: num(f, "amount"), method: str(f, "method") || "UPI",
    paid_on: str(f, "paid_on") || new Date().toISOString().slice(0, 10),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  const back = str(f, "back");
  if (back) redirect(back);
}

export async function deletePayment(f: FormData) {
  const sb = await ownerOnly();
  const { error } = await sb.from("payments").delete().eq("id", str(f, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function setOccupied(f: FormData) {
  const sb = await ownerOnly();
  const id = str(f, "id");
  const { error } = await sb.from("units").update({ occupied: str(f, "occupied") === "yes" }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

/** Toggle a unit's rent for one month: paid <-> not paid */
export async function togglePaid(f: FormData) {
  const sb = await ownerOnly();
  const unit_id = str(f, "unit_id");
  const month = str(f, "month");
  if (str(f, "paid") === "yes") {
    const { error } = await sb.from("payments").delete().eq("unit_id", unit_id).eq("month", month);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await sb.from("payments").insert({
      unit_id, month, tenant_id: str(f, "tenant_id") || null,
      amount: num(f, "amount"), method: str(f, "method") || "Cash",
      paid_on: new Date().toISOString().slice(0, 10),
    });
    if (error) throw new Error(error.message);
  }
  revalidatePath("/", "layout");
}

/* ---------- Logins (owner only, created from Settings) ---------- */

export async function createLogin(_: unknown, f: FormData) {
  try {
    const sb = await ownerOnly();
    const role = "caretaker"; // owners are created only in Supabase
    const unit_id = str(f, "unit_id");
    let full_name = str(f, "full_name");
    if (role === "caretaker") {
      if (!unit_id) return { error: "Pick the unit for this tenant." };
      const { data: u } = await sb.from("units").select("caretaker_name").eq("id", unit_id).maybeSingle();
      full_name = full_name || u?.caretaker_name || "Tenant";
    }
    const a = admin();
    const { data, error } = await a.auth.admin.createUser({
      email: str(f, "email"), password: str(f, "password"), email_confirm: true,
      user_metadata: { full_name },
    });
    if (error) return { error: error.message };
    const id = data.user.id;
    const p = await a.from("profiles").upsert({ id, role, full_name, owner_id: null });
    if (p.error) {
      await a.auth.admin.deleteUser(id); // undo, so the same email can be tried again
      return { error: p.error.message };
    }
    if (role === "caretaker") {
      const up = await sb.from("units").update({ caretaker_id: id }).eq("id", unit_id);
      if (up.error) return { error: up.error.message };
    }
    revalidatePath("/settings");
    return { ok: `Login created for ${full_name}.` };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function linkLogin(f: FormData) {
  const sb = await ownerOnly();
  const user_id = str(f, "user_id");
  const unit_id = str(f, "unit_id");
  if (unit_id) await sb.from("units").update({ caretaker_id: user_id }).eq("id", unit_id);
  revalidatePath("/settings");
}

export async function resetLoginPassword(f: FormData) {
  await ownerOnly();
  const { error } = await admin().auth.admin.updateUserById(str(f, "user_id"), { password: str(f, "password") });
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}

export async function deleteLogin(f: FormData) {
  const sb = await ownerOnly();
  const { data: { user } } = await sb.auth.getUser();
  const id = str(f, "user_id");
  if (id === user?.id) throw new Error("You can't delete your own login.");
  const { error } = await admin().auth.admin.deleteUser(id);
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}

/* ---------- Complaints ---------- */
export async function addComplaint(f: FormData) {
  const sb = await supabase();
  const message = str(f, "message");
  if (!message) return;
  const { error } = await sb.from("complaints").insert({ unit_id: str(f, "unit_id"), message });
  if (error) throw new Error(error.message);
  revalidatePath("/complaints");
}

export async function updateComplaint(f: FormData) {
  const sb = await ownerOnly();
  const status = ["open", "in_progress", "resolved"].includes(str(f, "status")) ? str(f, "status") : "open";
  const { error } = await sb.from("complaints")
    .update({ status, reply: str(f, "reply") || null, updated_at: new Date().toISOString() })
    .eq("id", str(f, "id"));
  if (error) throw new Error(error.message);
  revalidatePath("/complaints");
}
