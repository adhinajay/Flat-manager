"use client";
export default function PrintButton() {
  return <button className="btn ghost noprint" style={{ minHeight: 40 }} onClick={() => window.print()}>Print</button>;
}
