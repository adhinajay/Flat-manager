"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", d: "M4 11l8-7 8 7v9h-5v-6H9v6H4z" },
  { href: "/units", label: "Units", d: "M4 3h16v18H4zM9 8h2M13 8h2M9 12h2M13 12h2M10 21v-4h4v4" },
  { href: "/rent", label: "Rent", d: "M3 6h18v13H3zM3 10h18M7 15h4" },
  { href: "/settings", label: "Settings", d: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .2-1.5-1.5L17 5l-3-1-1 2h-2L10 4 7 5l.5 2.2L6 8.7 4 8.5 3 11.5l2 1v.1l-2 1 1 3 2-.2 1.5 1.5L7 19l3 1 1-2h2l1 2 3-1-.5-2.2 1.5-1.5 2 .2 1-3z" },
];

export default function Nav({ caretaker = false }: { caretaker?: boolean }) {
  const path = usePathname();
  const shown = caretaker ? items.slice(0, 2) : items;
  return (
    <nav className="nav" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}>
      {shown.map((i) => {
        const on = i.href === "/" ? path === "/" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={on ? "on" : ""}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={i.d} /></svg>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
