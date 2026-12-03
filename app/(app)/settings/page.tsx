import { supabase } from "@/lib/supabase";
import { signOut } from "../../actions";

export default async function Settings() {
  const sb = await supabase();
  const { data: { user } } = await sb.auth.getUser();
  return (
    <>
      <h1>Settings</h1>
      <div className="card">
        <div className="muted small">Signed in as</div>
        <div>{user?.email}</div>
      </div>
      <div className="card muted">
        Install on your phone: on iPhone open this site in Safari → Share → <b>Add to Home Screen</b>. On Android, Chrome menu → <b>Install app</b>.
      </div>
      <form action={signOut}><button className="btn ghost block">Sign out</button></form>
    </>
  );
}
