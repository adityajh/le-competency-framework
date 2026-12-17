import { useState, useMemo } from "react";
import DATA from "./designations.json";
const DESIGNATIONS = DATA.designations;

const LEVEL = { E: { name: "Entry", n: 1 }, P: { name: "Proficient", n: 2 }, M: { name: "Mastery", n: 3 } };
const NICE = { execution: "Execution focus", leadership: "Leadership", ip: "IP development", bd: "Business development", commercial: "Commercial acumen", stakeholder: "Stakeholder management" };
const bandNum = (b) => parseInt(b.slice(1), 10);
const STREAM_LABEL = (t) => (t === "Leadership" ? "Leadership (Business Head, COO, CEO)" : t);

function LevelDots({ n, color, size = 9 }) {
  return (
    <div style={{ display: "flex", gap: 4, justifyContent: "center" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: size, height: size, borderRadius: "50%", background: i < n ? color : "#D1D5DB" }} />
      ))}
    </div>
  );
}

const selectStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E5E7EB", background: "#fff",
  fontSize: 14, color: "#160E44", fontFamily: "inherit", cursor: "pointer",
};

export default function DesignationsSection({ domains, competencies, levelDefs }) {
  const streams = useMemo(() => [...new Set(DESIGNATIONS.map((d) => d.track))], []);
  const [stream, setStream] = useState("Facilitation");
  const inStream = useMemo(
    () => DESIGNATIONS.filter((d) => d.track === stream).sort((a, b) => bandNum(a.band) - bandNum(b.band)),
    [stream]
  );
  const [title, setTitle] = useState("Facilitator");
  const [view, setView] = useState("grid");
  const [cell, setCell] = useState(null);

  const role = inStream.find((d) => d.title === title) || inStream[0];
  const level = (ci, di) => LEVEL[role.req[ci * 3 + di]];
  const defOf = (compId, domId, lv) => levelDefs[compId]?.[domId]?.[lv.n - 1]?.def;

  const changeStream = (s) => {
    setStream(s);
    const first = DESIGNATIONS.filter((d) => d.track === s).sort((a, b) => bandNum(a.band) - bandNum(b.band))[0];
    setTitle(first.title);
    setCell(null);
  };

  const sel = cell && (() => {
    const ci = competencies.findIndex((c) => c.id === cell.comp);
    const di = domains.findIndex((d) => d.id === cell.dom);
    return { comp: competencies[ci], dom: domains[di], lv: level(ci, di) };
  })();

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12, marginBottom: 18 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", letterSpacing: "0.04em" }}>
          WORK STREAM
          <select value={stream} onChange={(e) => changeStream(e.target.value)} style={{ ...selectStyle, marginTop: 6 }}>
            {streams.map((s) => <option key={s} value={s}>{STREAM_LABEL(s)}</option>)}
          </select>
        </label>
        <label style={{ fontSize: 12, fontWeight: 700, color: "#6B7280", letterSpacing: "0.04em" }}>
          BAND AND DESIGNATION
          <select value={role.title} onChange={(e) => { setTitle(e.target.value); setCell(null); }} style={{ ...selectStyle, marginTop: 6 }}>
            {inStream.map((d) => <option key={d.title} value={d.title}>{d.band} · {d.title}</option>)}
          </select>
        </label>
      </div>

      <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, padding: 22 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, alignItems: "center", marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 19, fontWeight: 900, color: "#160E44", margin: 0 }}>{role.title}</h3>
            <div style={{ fontSize: 13, color: "#6B7280", marginTop: 2 }}>
              {role.band} · {role.family === "Shared" ? "Shared leadership" : `${role.family} / ${role.track}`}
              {role.pathway === "Both" ? " · Pathway: Build and Grow" : role.pathway.includes("led") ? ` · Pathway: ${role.pathway.split(",")[0]}, with both` : ` · Pathway: ${role.pathway}`}
            </div>
          </div>
          <div style={{ display: "flex", background: "#F3F4F6", borderRadius: 999, padding: 3 }}>
            {[["grid", "Grid"], ["text", "Sentences"]].map(([id, label]) => (
              <button key={id} onClick={() => setView(id)} style={{
                border: "none", borderRadius: 999, padding: "6px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer",
                background: view === id ? "#160E44" : "transparent", color: view === id ? "#fff" : "#374151",
              }}>{label}</button>
            ))}
          </div>
        </div>

        {(role.purpose || role.work) && (
          <div style={{ background: "#F9FAFB", borderRadius: 12, padding: "14px 16px", marginBottom: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", color: "#6B7280", marginBottom: 6 }}>THE ROLE</div>
            {role.purpose && <p style={{ fontSize: 14, color: "#160E44", margin: "0 0 10px", lineHeight: 1.55, fontWeight: 600 }}>{role.purpose}</p>}
            {role.work && (
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: "#374151", lineHeight: 1.6 }}>
                {role.work.map((w, i) => {
                  const c = w.indexOf(": ");
                  return <li key={i} style={{ marginBottom: 3 }}>{c > 0 && c < 45 ? <><strong style={{ color: "#160E44" }}>{w.slice(0, c)}:</strong>{w.slice(c + 1)}</> : w}</li>;
                })}
              </ul>
            )}
          </div>
        )}
        {!role.work && (
          <p style={{ fontSize: 12.5, color: "#9CA3AF", margin: "0 0 16px" }}>Role description to come. The levels below apply now.</p>
        )}

        {view === "grid" && (
          <>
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
                    {domains.map((d, di) => {
                      const lv = level(ci, di);
                      const active = cell?.comp === c.id && cell?.dom === d.id;
                      return (
                        <td key={d.id} style={{ width: "26%" }}>
                          <button
                            onClick={() => lv && setCell({ comp: c.id, dom: d.id })}
                            title={lv ? lv.name : "Not needed"}
                            style={{
                              width: "100%", border: "none", borderRadius: 8, padding: "14px 4px", outline: "none",
                              cursor: lv ? "pointer" : "default", background: active ? d.color + "33" : d.bg,
                              boxShadow: active ? `0 0 0 2.5px ${d.color}` : "none",
                            }}
                          >
                            <LevelDots n={lv ? lv.n : 0} color={d.color} />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12, color: "#6B7280", margin: "10px 0 0 4px" }}>
              {[[1, "Entry"], [2, "Proficient"], [3, "Mastery"], [0, "Not needed"]].map(([n, l]) => (
                <span key={l} style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><LevelDots n={n} color="#374151" size={7} />{l}</span>
              ))}
            </div>
            <div style={{ marginTop: 14, borderRadius: 10, padding: "12px 14px", fontSize: 13.5, lineHeight: 1.55,
              background: sel ? sel.dom.bg : "#F9FAFB", color: sel ? "#160E44" : "#6B7280" }}>
              {sel
                ? <><strong>{sel.comp.label} · {sel.dom.label} · {sel.lv.name}:</strong> {defOf(sel.comp.id, sel.dom.id, sel.lv)}</>
                : "Click a cell to read what that level looks like."}
            </div>
          </>
        )}

        {view === "text" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {domains.map((d, di) => {
              const items = competencies.map((c, ci) => ({ c, lv: level(ci, di) })).filter((x) => x.lv);
              if (!items.length) return null;
              return (
                <div key={d.id}>
                  <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", color: d.color, marginBottom: 8 }}>{d.label} <span style={{ color: "#9CA3AF", fontWeight: 600 }}>· {d.subtitle}</span></div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {items.map(({ c, lv }) => (
                      <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                        <div style={{ paddingTop: 5 }}><LevelDots n={lv.n} color={d.color} size={7} /></div>
                        <div style={{ fontSize: 13.5, color: "#374151", lineHeight: 1.55 }}>
                          <strong style={{ color: "#160E44" }}>{NICE[c.id] || c.label}, {lv.name}.</strong> {defOf(c.id, d.id, lv)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
