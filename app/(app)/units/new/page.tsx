import Link from "next/link";
import { addUnit } from "../../../actions";

export default function NewUnit() {
  return (
    <>
      <div className="row">
        <Link href="/units" className="iconbtn" aria-label="Back">‹</Link>
        <h1>Add unit</h1>
      </div>
      <form action={addUnit} className="card stack">
        <label className="f">Name<input name="name" required placeholder="Room 101 or Shop 2" /></label>
        <label className="f">Type
          <select name="kind" defaultValue="room"><option value="room">Room</option><option value="shop">Shop</option></select>
        </label>
        <label className="f">Monthly rent (₹)<input name="monthly_rent" type="number" min="0" step="1" required inputMode="numeric" /></label>
        <button className="btn block">Save unit</button>
      </form>
    </>
  );
}
