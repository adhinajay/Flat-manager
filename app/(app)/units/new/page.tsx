import { redirect } from "next/navigation";
import { getMe } from "@/lib/me";
import Link from "next/link";
import { addUnit } from "../../../actions";

export default async function NewUnit() {
  if ((await getMe()).isCaretaker) redirect("/");
  return (
    <>
      <div className="row">
        <Link href="/units" className="iconbtn" aria-label="Back">‹</Link>
        <h1>Add unit</h1>
      </div>
      <form action={addUnit} className="card stack">
        <div className="grid2">
          <label className="f">Room / shop number<input name="name" required placeholder="101 or Shop 2" /></label>
          <label className="f">Type
            <select name="kind" defaultValue="room"><option value="room">Room</option><option value="shop">Shop</option></select>
          </label>
        </div>
        <label className="f">Tenant name<input name="caretaker_name" placeholder="Person or shop renting it" /></label>
        <label className="f">Tenant phone<input name="caretaker_phone" type="tel" inputMode="tel" placeholder="98xxxxxxxx" /></label>
        <label className="f">Address<textarea name="address" placeholder="Building, street, area, city" /></label>
        <label className="f">Status
          <select name="occupied" defaultValue="no"><option value="no">Vacant</option><option value="yes">Occupied</option></select>
        </label>
        <label className="f">Monthly rent (₹)<input name="monthly_rent" type="number" min="0" step="1" required inputMode="numeric" /></label>
        <button className="btn block">Save unit</button>
      </form>
    </>
  );
}
