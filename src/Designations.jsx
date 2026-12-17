import { useState, useMemo } from "react";
import { DESIGNATIONS } from "./designations.js";

const FAMILIES = ["Program", "Marketing", "Support", "Shared"];
const FAMILY_NOTE = {
  Program: "Bands P1–P7",
  Marketing: "Bands M1–M7",
  Support: "Bands S0–S7",
  Shared: "Bands 8–10, across all families",
};
const LEVEL = { E: { name: "Entry", idx: 0 }, P: { name: "Proficient", idx: 1 }, M: { name: "Mastery", idx: 2 } };
const bandNum = (b) => parseInt(b.slice(1), 10);

function LevelChip({ v, color, active, onClick }) {
  const na = !LEVEL[v];
  const fill = { E: color + "1A", P: color + "40", M: color + "73" }[v];
  return (
    <button
      onClick={na ? undefined : onClick}
      style={{
        width: "100%", border: "none", borderRadius: 8, padding: "10px 2px", cursor: na ? "default" : "pointer",
        background: na ? "#F3F4F6" : fill, color: na ? "#9CA3AF" : "#160E44",
        fontSize: 12.5, fontWeight: na ? 500 : 700, outline: "none",
        boxShadow: active ? `0 0 0 2px ${color}` : "none",
      }}
    >
      {na ? "Not needed" : LEVEL[v].name}
    </button>
  );
}

export default function DesignationsSection({ domains, competencies, levelDefs }) {
  const [family, setFamily] = useState("Program");
  const [pick, setPick] = useState("Facilitator");
  const [cell, setCell] = useState(null);

  const tracks = useMemo(() => {
    const m = new Map();
    DESIGNATIONS.filter((d) => d.family === family).forEach((d) => {
      if (!m.has(d.track)) m.set(d.track, []);
      m.get(d.track).push(d);
    });
    for (const list of m.values()) list.sort((a, b) => bandNum(a.band) - bandNum(b.band));
    return [...m.entries()];
  }, [family]);

  const role = DESIGNATIONS.find((d) => d.title === pick);
  const choose = (t) => { setPick(t); setCell(null); };

  const def = cell && role ? (() => {
    const ci = competencies.findIndex((c) => c.id === cell.comp);
    const di = domains.findIndex((d) => d.id === cell.dom);
    const v = role.req[ci * 3 + di];
    const lv = LEVEL[v];
    const text = lv ? levelDefs[cell.comp]?.[cell.dom]?.[lv.idx]?.def : null;
    return { v, lv, text, comp: competencies[ci], dom: domains[di] };
  })() : null;

  return (
    <div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        {FAMILIES.map((f) => (
          <button key={f} onClick={() => setFamily(f)} style={{
            border: "1.5px solid " + (family === f ? "#160E44" : "#E5E7EB"), background: family === f ? "#160E44" : "#fff",
            color: family === f ? "#fff" : "#374151", borderRadius: 999, padding: "7px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer",
          }}>{f}</button>
        ))}
        <span style={{ alignSelf: "center", fontSize: 12.5, color: "#6B7280", marginLeft: 4 }}>{FAMILY_NOTE[family]}</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12, marginBottom: 28 }}>
        {tracks.map(([track, list]) => (
          <div key={track} style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.06em", color: "#6B7280", textTransform: "uppercase", marginBottom: 4 }}>{track}</div>
            <div style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 10 }}>Pathway: {list[0].pathway === "Both" ? "Build and Grow" : list[0].pathway}</div>
            <div style={{ display: "flex", flexDirection: "column-reverse", gap: 6 }}>
              {list.map((d) => (
                <button key={d.title} onClick={() => choose(d.title)} style={{
                  textAlign: "left", border: "1.5px solid " + (pick === d.title ? "#3663AD" : "#EEF0F3"),
                  background: pick === d.title ? "#EBF1FA" : "#FAFAFB", borderRadius: 8, padding: "7px 9px", cursor: "pointer",
                  display: "flex", gap: 8, alignItems: "baseline",
                }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#3663AD", minWidth: 24 }}>{d.band}</span>
                  <span style={{ fontSize: 12.5, color: "#160E44", lineHeight: 1.35 }}>{d.title}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {role && (
        <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, padding: 22 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "baseline", marginBottom: 4 }}>
            <h3 style={{ fontSize: 19, fontWeight: 900, color: "#160E44", margin: 0 }}>{role.title}</h3>
            <span style={{ fontSize: 13, color: "#6B7280" }}>{role.band} · {role.family}{role.family !== "Shared" ? ` / ${role.track}` : ""}</span>
          </div>
          <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 16px" }}>The level this designation needs in each of the 18 cells. Click a cell to read what that level looks like.</p>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 5 }}>
              <thead>
                <tr>
                  <th />
                  {domains.map((d) => (
                    <th key={d.id} style={{ fontSize: 11.5, fontWeight: 800, letterSpacing: "0.06em", color: d.color, padding: "0 0 4px" }}>{d.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {competencies.map((c, ci) => (
                  <tr key={c.id}>
                    <td style={{ fontSize: 12, fontWeight: 800, color: "#160E44", paddingRight: 6, lineHeight: 1.25 }}>{c.label}</td>
                    {domains.map((d, di) => (
                      <td key={d.id} style={{ width: "26%" }}>
                        <LevelChip v={role.req[ci * 3 + di]} color={d.color}
                          active={cell?.comp === c.id && cell?.dom === d.id}
                          onClick={() => setCell({ comp: c.id, dom: d.id })} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {def && def.lv && (
            <div style={{ marginTop: 14, background: def.dom.bg, borderRadius: 10, padding: "12px 14px", fontSize: 13.5, color: "#160E44", lineHeight: 1.55 }}>
              <strong>{def.comp.label} · {def.dom.label} · {def.lv.name}:</strong> {def.text}
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        <div style={{ background: "#F0F4FF", border: "1.5px solid #C7D4F5", borderRadius: 10, padding: "13px 16px", fontSize: 13, color: "#3663AD", lineHeight: 1.55 }}>
          <strong>Moving up.</strong> Inside a band you grow Entry → Proficient → Mastery; that changes pay, not title. Promotion to the next band changes the title, and needs evidence from two sources, the minimum time in band (12 months in bands 1–3, 18 months in bands 4–6) and an open seat.
        </div>
        <div style={{ background: "#F3F4F6", border: "1.5px solid #E5E7EB", borderRadius: 10, padding: "13px 16px", fontSize: 13, color: "#374151", lineHeight: 1.55 }}>
          <strong>How a level is rated.</strong> Every rating needs a real example of the work. Entry and Proficient: one example you and your lead agree on. Mastery: at least two examples from two different sources. Nobody is rated Mastery on their own word.
        </div>
      </div>
    </div>
  );
}
