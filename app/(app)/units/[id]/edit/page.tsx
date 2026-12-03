import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getMe } from "@/lib/me";
import type { Unit } from "@/lib/rent";
import { deleteUnit, updateUnit } from "../../../../actions";

export const dynamic = "force-dynamic";

export default async function EditUnit({ params }: { params: Promise<{ id: string }> }) {
  if ((await getMe()).isCaretaker) redirect("/");
  const { id } = await params;
  const sb = await supabase();
  const [{ data: unit }, { data: caretakers }] = await Promise.all([
    sb.from("units").select("*").eq("id", id).maybeSingle<Unit>(),
    sb.from("profiles").select("id, full_name").eq("role", "caretaker"),
  ]);
  if (!unit) notFound();

  return (
    <>
      <div className="row">
        <Link href={`/units/${unit.id}`} className="iconbtn" aria-label="Back">‹</Link>
        <h1>Edit {unit.name}</h1>
      </div>
      <form action={updateUnit} className="card stack">
        <input type="hidden" name="id" value={unit.id} />
        <div className="grid2">
          <label className="f">Room / shop number<input name="name" defaultValue={unit.name} required /></label>
          <label className="f">Type
            <select name="kind" defaultValue={unit.kind}><option value="room">Room</option><option value="shop">Shop</option></select>
          </label>
        </div>
        <div className="grid2">
          <label className="f">Monthly rent (₹)<input name="monthly_rent" type="number" min="0" defaultValue={Number(unit.monthly_rent)} required /></label>
          <label className="f">Status
            <select name="occupied" defaultValue={unit.occupied ? "yes" : "no"}><option value="yes">Occupied</option><option value="no">Vacant</option></select>
          </label>
        </div>
        <label className="f">Address<textarea name="address" defaultValue={unit.address ?? ""} /></label>
        <label className="f">Caretaker name<input name="caretaker_name" defaultValue={unit.caretaker_name ?? ""} /></label>
        <label className="f">Caretaker phone<input name="caretaker_phone" type="tel" defaultValue={unit.caretaker_phone ?? ""} /></label>
        <label className="f">Caretaker login (can view this unit)
          <select name="caretaker_id" defaultValue={unit.caretaker_id ?? ""}>
            <option value="">None</option>
            {(caretakers ?? []).map((c: { id: string; full_name: string | null }) => <option key={c.id} value={c.id}>{c.full_name ?? "Caretaker"}</option>)}
          </select>
        </label>
        <button className="btn block">Save changes</button>
      </form>
      <form action={deleteUnit}>
        <input type="hidden" name="id" value={unit.id} />
        <button className="btn danger block">Delete unit and all its history</button>
      </form>
    </>
  );
}
