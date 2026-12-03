export default function Loading() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }} aria-busy="true" aria-label="Loading">
      <div className="skel" style={{ height: 26, width: "55%" }} />
      <div className="skel" style={{ height: 150, borderRadius: 24 }} />
      <div className="grid3">
        <div className="skel" style={{ height: 76 }} /><div className="skel" style={{ height: 76 }} /><div className="skel" style={{ height: 76 }} />
      </div>
      <div className="skel" style={{ height: 68 }} /><div className="skel" style={{ height: 68 }} /><div className="skel" style={{ height: 68 }} />
    </div>
  );
}
