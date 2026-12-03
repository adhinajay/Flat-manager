import Nav from "./Nav";
import { getMe } from "@/lib/me";
import { initials } from "@/lib/rent";
import { signOut } from "../actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { email, name, isCaretaker } = await getMe();

  return (
    <>
      <header className="topbar">
        <div className="row" style={{ gap: 10 }}>
          <span style={{ width: 36, height: 36, borderRadius: 11, background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <img src="/logo-icon.png" alt="" width={24} height={26} style={{ width: 24, height: "auto" }} />
          </span>
          <span style={{ fontSize: 21, fontWeight: 700 }}><span>Flat</span><span style={{ color: "#2fc27a" }}>Ease</span></span>
        </div>
        <details className="usermenu">
          <summary aria-label="Account menu">
            <span className="uname">{name}</span>
            <span className="avatar" style={{ width: 40, height: 40, borderRadius: 999 }}>{initials(name.replace(/[._-]+/g, " "))}</span>
          </summary>
          <div className="menu">
            <div style={{ fontWeight: 600 }}>{name}</div>
            <div className="small" style={{ color: "var(--accent)" }}>{isCaretaker ? "Tenant" : "Owner"}</div>
            <div className="muted small" style={{ wordBreak: "break-all" }}>{email}</div>
            <form action={signOut}><button className="btn ghost block" style={{ minHeight: 44, marginTop: 10 }}>Sign out</button></form>
          </div>
        </details>
      </header>
      <main className="shell" style={{ paddingTop: 4 }}>{children}</main>
      <Nav caretaker={isCaretaker} />
    </>
  );
}
