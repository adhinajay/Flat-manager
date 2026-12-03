import Nav from "./Nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="shell">{children}</main>
      <Nav />
    </>
  );
}
