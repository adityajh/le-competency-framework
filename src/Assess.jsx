import { useState, useMemo } from "react";
import { ASSESS_BLOB } from "./assessData.js";

// Private assessment tab. Names, role requirements and ratings are stored
// encrypted (AES-GCM, key from the passphrase via PBKDF2), so nothing readable
// sits in the public repo. Edits are kept in this browser only; the copy
// buttons move them into the Google Sheet, which stays the master record.

const STORE_KEY = "lecf-assess-v1";
const LEVELS = ["E", "P", "M"];
const LEVEL_NAME = { E: "Entry", P: "Proficient", M: "Mastery" };
const DOMS = [
  { id: "deliver", label: "Deliver", color: "#0d9488", soft: "#E6F7F6" },
  { id: "build", label: "Build", color: "#3663AD", soft: "#EBF1FA" },
  { id: "grow", label: "Grow", color: "#6366f1", soft: "#EEEEFF" },
];
const INK = "#160E44";
const RED = "#B3261E";
const GREEN = "#047857";

const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function decrypt(pass) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: b64(ASSESS_BLOB.salt), iterations: ASSESS_BLOB.iter, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
  );
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(ASSESS_BLOB.iv) }, key, b64(ASSESS_BLOB.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

function loadLocal() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch { return null; }
}
function saveLocal(v) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch { /* storage unavailable */ }
}

const idx = (l) => LEVELS.indexOf(l);
function gapOf(have, need) {
  if (!have || !need) return null;
  return idx(have) - idx(need);
}

function summarise(person, role, keys) {
  let rated = 0, below = 0, required = 0;
  keys.forEach((k) => {
    const need = role?.req[k];
    if (person.ratings[k]) rated++;
    if (need) required++;
    const g = gapOf(person.ratings[k], need);
    if (g !== null && g < 0) below++;
  });
  return { rated, below, required };
}

// One cell: three steps (Entry, Proficient, Mastery). Filled steps show the
// person's level; a ring marks the level the role needs.
function LevelSteps({ dom, have, need, mode, onPick, onHover }) {
  return (
    <div style={{ display: "flex", gap: 4 }} onMouseLeave={() => onHover(null)}>
      {LEVELS.map((l, i) => {
        const filled = have && i <= idx(have);
        const isNeed = need === l;
        return (
          <button
            key={l}
            onClick={() => onPick(l)}
            onMouseEnter={() => onHover(l)}
            onFocus={() => onHover(l)}
            aria-label={`${LEVEL_NAME[l]}${isNeed ? " (role needs this)" : ""}`}
            style={{
              width: 34, height: 28, borderRadius: 7, cursor: "pointer",
              border: isNeed ? `2px solid ${INK}` : `1.5px solid ${filled ? dom.color : "#D1D5DB"}`,
              background: filled ? dom.color : "#fff",
              color: filled ? "#fff" : "#9CA3AF",
              fontWeight: 800, fontSize: 11.5, padding: 0,
              boxShadow: isNeed && mode === "req" ? `0 0 0 3px ${dom.color}33` : "none",
              transition: "background 120ms, border-color 120ms",
            }}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}

export default function AssessSection({ competencies, levelDefs }) {
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [base, setBase] = useState(null);
  const [edits, setEdits] = useState({ ratings: {}, req: {}, notes: {} });
  const [who, setWho] = useState(0);
  const [mode, setMode] = useState("rate"); // "rate" | "req"
  const [pane, setPane] = useState("levels"); // "levels" | "card"
  const [hover, setHover] = useState(null); // { comp, dom, level }
  const [copied, setCopied] = useState("");

  const keys = useMemo(() => competencies.flatMap((c) => DOMS.map((d) => `${c.id}.${d.id}`)), [competencies]);

  const unlock = async () => {
    setErr(""); setBusy(true);
    try {
      const d = await decrypt(pass.trim());
      const local = loadLocal();
      if (local && local.version === d.version) setEdits({ ratings: local.ratings || {}, req: local.req || {}, notes: local.notes || {} });
      setBase(d); setPass("");
    } catch {
      setErr("That passphrase didn't work.");
    }
    setBusy(false);
  };

  const people = useMemo(() => base ? base.people.map((p) => ({
    ...p, ratings: { ...p.ratings, ...(edits.ratings[p.name] || {}) }, note: edits.notes[p.name] ?? p.note,
  })) : [], [base, edits]);
  const roles = useMemo(() => base ? base.roles.map((r) => ({ ...r, req: { ...r.req, ...(edits.req[r.role] || {}) } })) : [], [base, edits]);

  if (!base) {
    return (
      <div style={{ maxWidth: 420, margin: "40px auto", background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 16, padding: 30, boxShadow: "0 8px 30px rgba(22,14,68,0.06)" }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", color: "#25BCBD", textTransform: "uppercase", marginBottom: 8 }}>Private</div>
        <h2 style={{ fontWeight: 900, fontSize: 21, color: INK, margin: "0 0 8px" }}>Team assessment</h2>
        <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 18px", lineHeight: 1.6 }}>The data on this tab is encrypted. Enter the passphrase to open it.</p>
        <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlock()}
          placeholder="Passphrase" autoComplete="current-password"
          style={{ width: "100%", boxSizing: "border-box", padding: "11px 12px", fontSize: 14, border: "1.5px solid #D1D5DB", borderRadius: 9, marginBottom: 10, outline: "none" }} />
        <button onClick={unlock} disabled={busy} style={{ width: "100%", background: INK, color: "#fff", border: "none", borderRadius: 9, padding: "11px 0", fontWeight: 700, fontSize: 13, cursor: "pointer", opacity: busy ? 0.7 : 1 }}>
          {busy ? "Unlocking…" : "Unlock"}
        </button>
        {err && <p style={{ color: RED, fontSize: 12.5, margin: "10px 0 0" }}>{err}</p>}
      </div>
    );
  }

  const update = (next) => { setEdits(next); saveLocal({ version: base.version, ...next }); };
  const person = people[who];
  const role = roles.find((r) => r.role === person.role);

  const pick = (k, level) => {
    if (mode === "rate") {
      const cur = edits.ratings[person.name] || {};
      const val = person.ratings[k] === level ? "" : level; // click again to clear
      update({ ...edits, ratings: { ...edits.ratings, [person.name]: { ...cur, [k]: val } } });
    } else if (role) {
      const cur = edits.req[role.role] || {};
      const val = role.req[k] === level ? "" : level;
      update({ ...edits, req: { ...edits.req, [role.role]: { ...cur, [k]: val } } });
    }
  };
  const setNote = (val) => update({ ...edits, notes: { ...edits.notes, [person.name]: val } });

  const tsv = (rows) => rows.map((r) => r.join("\t")).join("\n");
  const copy = async (label, text) => {
    try { await navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(""), 2000); } catch { setCopied("error"); }
  };
  const copyAssess = () => copy("assess", tsv(people.map((p) => [p.name, p.role, p.band, ...keys.map((k) => p.ratings[k] || "")])));
  const copyReq = () => copy("req", tsv(roles.map((r) => [r.role, r.band, r.family, ...keys.map((k) => r.req[k] || "n/a")])));
  const reset = () => { if (window.confirm("Clear the changes made in this browser and return to the saved data?")) update({ ratings: {}, req: {}, notes: {} }); };

  const me = summarise(person, role, keys);
  const hoverText = (() => {
    if (!hover) return null;
    const comp = competencies.find((c) => c.id === hover.comp);
    const dom = DOMS.find((d) => d.id === hover.dom);
    const def = levelDefs[hover.comp]?.[hover.dom]?.[idx(hover.level)]?.def;
    return { comp: comp?.label, dom, level: LEVEL_NAME[hover.level], def };
  })();

  const btn = { border: "1.5px solid #D1D5DB", background: "#fff", borderRadius: 8, padding: "8px 14px", fontWeight: 600, fontSize: 12.5, cursor: "pointer", color: "#374151" };

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 12, marginBottom: 18 }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, color: INK, margin: "0 0 6px" }}>Team assessment</h2>
          <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>Click a step to set the level; click it again to clear. The ringed step is what the role needs.</p>
        </div>
        <button onClick={() => setBase(null)} style={{ ...btn, marginLeft: "auto" }}>Lock</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(200px, 240px) 1fr", gap: 18, alignItems: "start" }} className="assess-grid">
        {/* People */}
        <div className="assess-people" style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, padding: 8, maxHeight: 640, overflowY: "auto" }}>
          {people.map((p, i) => {
            const r = roles.find((x) => x.role === p.role);
            const s = summarise(p, r, keys);
            const active = i === who;
            return (
              <button key={p.name} onClick={() => setWho(i)} style={{
                display: "block", width: "100%", textAlign: "left", border: "none", cursor: "pointer",
                background: active ? INK : "transparent", color: active ? "#fff" : INK,
                borderRadius: 10, padding: "10px 12px", marginBottom: 2,
              }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{p.name}</div>
                <div style={{ fontSize: 11, opacity: 0.75, marginTop: 2 }}>{p.band ? `${p.band} · ` : ""}{p.role || "No role yet"}</div>
                {r && (
                  <div style={{ fontSize: 10.5, marginTop: 4, fontWeight: 700, color: active ? "#C7D4F5" : s.below ? RED : s.rated ? GREEN : "#9CA3AF" }}>
                    {s.rated ? `${s.rated}/18 rated${s.below ? ` · ${s.below} below` : " · on track"}` : "Not rated"}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, padding: "14px 16px", marginBottom: 12 }}>
            <div>
              <div style={{ fontWeight: 900, fontSize: 17, color: INK }}>{person.name}</div>
              <div style={{ fontSize: 12.5, color: "#6B7280" }}>{person.role || "No role yet"}{person.band ? ` · ${person.band}` : ""}</div>
            </div>
            {role && (
              <div style={{ display: "flex", gap: 8, marginLeft: 8 }}>
                <Stat label="Rated" value={`${me.rated}/18`} />
                <Stat label="Below role" value={me.below} tone={me.below ? RED : GREEN} />
              </div>
            )}
            <div style={{ marginLeft: "auto", display: "flex", background: "#F3F4F6", borderRadius: 9, padding: 3 }}>
              {[["rate", "Rate person"], ["req", "Set role needs"]].map(([id, label]) => (
                <button key={id} onClick={() => setMode(id)} style={{
                  border: "none", cursor: "pointer", borderRadius: 7, padding: "7px 12px", fontSize: 12, fontWeight: 700,
                  background: mode === id ? "#fff" : "transparent", color: mode === id ? INK : "#6B7280",
                  boxShadow: mode === id ? "0 1px 3px rgba(0,0,0,0.12)" : "none",
                }}>{label}</button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {[["levels", "Competencies"], ["card", "Role card"]].map(([id, label]) => (
              <button key={id} onClick={() => setPane(id)} style={{
                border: "1.5px solid " + (pane === id ? INK : "#E5E7EB"), background: pane === id ? INK : "#fff",
                color: pane === id ? "#fff" : "#374151", borderRadius: 999, padding: "6px 14px", fontSize: 12.5, fontWeight: 700, cursor: "pointer",
              }}>{label}</button>
            ))}
          </div>

          {pane === "card" && <RoleCard card={person.card} />}

          {pane === "levels" && <>
          {mode === "req" && role && (
            <div style={{ background: "#FFF8E1", border: "1.5px solid #F5DFA0", borderRadius: 10, padding: "9px 14px", fontSize: 12.5, color: "#6B4E00", marginBottom: 12 }}>
              Setting what <strong>{role.role}</strong> needs. This applies to everyone in this role{role.note ? `. ${role.note}` : ""}.
            </div>
          )}

          {!role ? (
            <div style={{ background: "#fff", border: "1.5px dashed #D1D5DB", borderRadius: 14, padding: 28, textAlign: "center", color: "#6B7280", fontSize: 13 }}>
              This person has no role in the requirements yet.
            </div>
          ) : (
            <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 640 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", padding: "12px 14px", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6B7280" }}>Competency</th>
                    {DOMS.map((d) => (
                      <th key={d.id} style={{ padding: "12px 8px" }}>
                        <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: d.color, background: d.soft, borderRadius: 6, padding: "4px 10px" }}>{d.label}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {competencies.map((c) => (
                    <tr key={c.id}>
                      <td style={{ padding: "12px 14px", borderTop: "1px solid #F0F1F4", fontWeight: 800, fontSize: 12, letterSpacing: "0.02em", color: INK }}>{c.label}</td>
                      {DOMS.map((d) => {
                        const k = `${c.id}.${d.id}`;
                        const need = role.req[k] || "";
                        const have = person.ratings[k] || "";
                        const g = gapOf(have, need);
                        const tint = mode === "req" ? "transparent" : g === null ? "transparent" : g < 0 ? "#FDECEA" : "#E8F5EE";
                        return (
                          <td key={d.id} style={{ padding: "10px 8px", borderTop: "1px solid #F0F1F4", background: tint }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: !need && mode === "rate" ? 0.55 : 1 }}>
                              <LevelSteps dom={d} have={mode === "rate" ? have : ""} need={need} mode={mode}
                                onPick={(l) => pick(k, l)}
                                onHover={(l) => setHover(l ? { comp: c.id, dom: d.id, level: l } : null)} />
                              <span style={{ width: 22, fontSize: 11.5, fontWeight: 800, color: g === null ? "#C0C4CC" : g < 0 ? RED : GREEN }}>
                                {mode === "req" ? "" : !need ? "n/a" : g === null ? "" : g > 0 ? `+${g}` : g === 0 ? "✓" : g}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ minHeight: 64, marginTop: 12, background: hoverText ? "#fff" : "transparent", border: hoverText ? "1.5px solid #E5E7EB" : "1.5px dashed #E5E7EB", borderRadius: 12, padding: "12px 16px" }}>
            {hoverText ? (
              <>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: hoverText.dom.color }}>
                  {hoverText.comp} · {hoverText.dom.label} · {hoverText.level}
                </div>
                <div style={{ fontSize: 13.5, color: "#1F2937", marginTop: 4, lineHeight: 1.55 }}>{hoverText.def}</div>
              </>
            ) : (
              <div style={{ fontSize: 12.5, color: "#9CA3AF" }}>Hover over a step to read what that level looks like.</div>
            )}
          </div>

          {mode === "rate" && (
            <p style={{ fontSize: 12, color: "#374151", marginTop: 10, lineHeight: 1.55, background: "#FFF8E6", borderRadius: 10, padding: "8px 12px" }}>
              <strong>Evidence:</strong> every rating needs a real example of the work. Entry and Proficient: one example the person and their lead agree on. Mastery: at least two examples from two different sources. Nobody rates themselves Mastery on their own word.
            </p>
          )}

          </>}

          <textarea value={person.note || ""} onChange={(e) => setNote(e.target.value)} placeholder="Your note on this person"
            style={{ width: "100%", boxSizing: "border-box", minHeight: 64, marginTop: 12, padding: 12, fontSize: 13, borderRadius: 12, border: "1.5px solid #E5E7EB", fontFamily: "inherit", resize: "vertical" }} />

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12, alignItems: "center" }}>
            <button onClick={copyAssess} style={{ ...btn, background: INK, color: "#fff", border: "none" }}>{copied === "assess" ? "Copied" : "Copy ratings"}</button>
            <button onClick={copyReq} style={{ ...btn, background: "#3663AD", color: "#fff", border: "none" }}>{copied === "req" ? "Copied" : "Copy role needs for the sheet"}</button>
            <button onClick={reset} style={btn}>Reset browser changes</button>
            {copied === "error" && <span style={{ fontSize: 12, color: RED }}>Your browser blocked the clipboard.</span>}
          </div>
          <p style={{ fontSize: 11.5, color: "#9CA3AF", marginTop: 10, lineHeight: 1.6 }}>
            Changes save in this browser only. Ratings stay private: to make them permanent, copy them and have the tool's private data updated (they no longer go into the Google Sheet). Role needs go into the Role Requirements tab from A5.
          </p>
        </div>
      </div>
      <style>{`.assess-grid > * { min-width: 0; } @media (max-width: 760px) { .assess-grid { grid-template-columns: 1fr !important; } .assess-people { max-height: 260px !important; } }`}</style>
    </div>
  );
}

const QUARTERS = ["Q1 (Apr-Jun)", "Q2 (Jul-Sep)", "Q3 (Oct-Dec)", "Q4 (Jan-Mar)"];
function Block({ title, children }) {
  return (
    <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 12, padding: "12px 16px", marginBottom: 10 }}>
      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6B7280", marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13, color: "#1F2937", lineHeight: 1.6, whiteSpace: "pre-line" }}>{children}</div>
    </div>
  );
}
function RoleCard({ card }) {
  if (!card) return <div style={{ background: "#fff", border: "1.5px dashed #D1D5DB", borderRadius: 14, padding: 24, textAlign: "center", color: "#6B7280", fontSize: 13 }}>No role card for this person yet.</div>;
  const two = (a) => a.filter((x) => x && x.trim()).join("\n");
  return (
    <div>
      <div style={{ fontSize: 12.5, color: "#6B7280", margin: "0 0 10px" }}>
        This year's KRA, from the strategy map. {card.kra_link
          ? <a href={card.kra_link} target="_blank" rel="noreferrer" style={{ color: "#3663AD", fontWeight: 700 }}>{card.kra_label || "Open KRA"}</a>
          : <strong>{card.kra_label}</strong>}
      </div>
      {card.accountable && <Block title="Accountable for">{card.accountable.replace(/^Accountable for(\s*\(sub-KRA areas\))?:\n?/, "")}</Block>}
      {card.kra && <Block title="KRA detail">{card.kra}</Block>}
      {card.metrics && <Block title="Metrics and targets">{card.metrics}</Block>}
      <Block title="Quarterly reviews">
        {QUARTERS.map((q, i) => (
          <div key={q} style={{ display: "flex", gap: 10, padding: "4px 0", borderTop: i ? "1px solid #F0F1F4" : "none" }}>
            <span style={{ minWidth: 92, fontWeight: 700, color: INK }}>{q}</span>
            <span style={{ color: card.q[i] ? "#1F2937" : "#9CA3AF" }}>{card.q[i] || "Not yet"}</span>
          </div>
        ))}
      </Block>
      {two(card.overlaps) && <Block title="Overlaps">{two(card.overlaps)}</Block>}
      {two(card.gaps) && <Block title="Gaps">{two(card.gaps)}</Block>}
    </div>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div style={{ background: "#F8F9FB", borderRadius: 9, padding: "5px 12px", textAlign: "center" }}>
      <div style={{ fontSize: 15, fontWeight: 900, color: tone || INK }}>{value}</div>
      <div style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#9CA3AF" }}>{label}</div>
    </div>
  );
}
