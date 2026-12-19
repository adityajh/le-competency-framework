import { useState, useEffect, useCallback, useRef } from "react";
import DATA from "./designations.json";
import * as V from "./vault.js";

// Assessment tab. Admin passphrase opens everyone; personal passphrases open one
// record. Everything is encrypted in the browser; the server stores snapshots
// (who saved what, when) and enforces who may see and write what.
// Spec: docs/ASSESSMENT-SPEC.md

const COMP_ORDER = ["execution", "leadership", "ip", "bd", "commercial", "stakeholder"];
const DOM_ORDER = ["deliver", "build", "grow"];
const ROLE_REQ = Object.fromEntries(DATA.designations.map((d) => [d.title, {
  band: d.band,
  req: Object.fromEntries(d.req.map((v, i) => [`${COMP_ORDER[Math.floor(i / 3)]}.${DOM_ORDER[i % 3]}`, v === "n/a" ? "" : v])),
}]));
const TITLES = DATA.designations.map((d) => d.title);
// A person can hold a second role (two work streams). Each cell needs the higher of the two.
function reqFor(p) {
  const a = ROLE_REQ[p?.role]?.req || {};
  const b = ROLE_REQ[p?.role2]?.req || {};
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) if (v && (!out[k] || "EPM".indexOf(v) > "EPM".indexOf(out[k]))) out[k] = v;
  return out;
}
const roleText = (p) => {
  if (!p?.role) return "No role yet";
  const one = `${p.band ? `${p.band} · ` : ""}${p.role}`;
  return p.role2 ? `${one} + ${ROLE_REQ[p.role2]?.band || ""} · ${p.role2}` : one;
};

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
const AMBER = "#B45309";
const idx = (l) => LEVELS.indexOf(l);
// Unsaved-changes guard: compare what's on screen with the last saved snapshot.
const J = (o) => JSON.stringify(o ?? null);
const cleanR = (r) => Object.fromEntries(Object.entries(r || {}).filter(([, v]) => v).sort());
const LEAVE_MSG = "You have unsaved changes. Leave without saving?";
function useReportDirty(ctx, dirty) {
  useEffect(() => { ctx.dirtyRef.current = dirty; }, [ctx.dirtyRef, dirty]);
  useEffect(() => () => { ctx.dirtyRef.current = false; }, [ctx.dirtyRef]);
}
const KIND_LABEL = { self: "Self-ratings", reflect: "Gap and development draft", lead: "Lead ratings", agreed: "Agreed goals", adminnote: "Admin note", journal: "Personal notes" };
const EMPTY_DEV = { cells: "", jdi: "", support: "" };
const fmt = (t) => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

async function api(body, session) {
  const r = await fetch("/api/assess", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(session ? { Authorization: `Bearer ${session}` } : {}) },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({ error: "The server could not be reached." }));
  if (!r.ok) throw new Error(j.error || "Something went wrong.");
  return j;
}

// Latest snapshot of a kind for a person and round (round null = between rounds).
function latest(snaps, pid, rid, kind, status) {
  for (let i = snaps.length - 1; i >= 0; i--) {
    const s = snaps[i];
    if (s.person_id === pid && s.round_id === rid && s.kind === kind && (!status || s.status === status)) return s;
  }
  return null;
}
const isSubmitted = (snaps, pid, rid, kind) => !!latest(snaps, pid, rid, kind, "submitted");

// ─── shared UI ────────────────────────────────────────────────────────────────
const card = { background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, padding: "14px 16px", marginBottom: 12 };
const btn = { border: "1.5px solid #D1D5DB", background: "#fff", borderRadius: 8, padding: "8px 14px", fontWeight: 700, fontSize: 12.5, cursor: "pointer", color: "#374151" };
const primary = { ...btn, background: INK, color: "#fff", border: "1.5px solid " + INK };
const label = { fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6B7280", marginBottom: 6 };
const area = { width: "100%", boxSizing: "border-box", minHeight: 70, padding: 10, fontSize: 13, borderRadius: 10, border: "1.5px solid #E5E7EB", fontFamily: "inherit", resize: "vertical", lineHeight: 1.5 };

function Banner({ tone = "info", children }) {
  const c = { info: ["#EEF2FF", "#3730A3"], ok: ["#E8F5EE", GREEN], warn: ["#FFF8E6", AMBER], err: ["#FDECEA", RED] }[tone];
  return <div style={{ background: c[0], color: c[1], borderRadius: 10, padding: "10px 14px", fontSize: 13, fontWeight: 600, marginBottom: 12, lineHeight: 1.5 }}>{children}</div>;
}

function LevelSteps({ dom, have, need, other, editable, onPick, onHover }) {
  return (
    <div style={{ display: "flex", gap: 4 }} onMouseLeave={() => onHover(null)}>
      {LEVELS.map((l, i) => {
        const filled = have && i <= idx(have);
        const isNeed = need === l;
        const isOther = other === l;
        return (
          <button key={l} type="button" aria-disabled={!editable}
            onClick={() => editable && onPick(l)} onMouseEnter={() => onHover(l)} onFocus={() => onHover(l)}
            aria-label={`${LEVEL_NAME[l]}${isNeed ? " (role needs this)" : ""}`}
            style={{
              position: "relative", width: 34, height: 28, borderRadius: 7, cursor: editable ? "pointer" : "default", padding: 0,
              border: isNeed ? `2px solid ${INK}` : `1.5px solid ${filled ? dom.color : "#D1D5DB"}`,
              background: filled ? dom.color : "#fff", color: filled ? "#fff" : "#9CA3AF", fontWeight: 800, fontSize: 11.5,
            }}>
            {l}
            {isOther && <span style={{ position: "absolute", bottom: -7, left: "50%", transform: "translateX(-50%)", width: 8, height: 8, borderRadius: "50%", background: AMBER, border: "1.5px solid #fff" }} />}
          </button>
        );
      })}
    </div>
  );
}

// 18-cell grid. `value` is editable; `other` (optional) shows as an amber dot.
function RatingGrid({ competencies, levelDefs, req, value, other, otherLabel, editable, onPick }) {
  const [hover, setHover] = useState(null);
  const hv = hover && (() => {
    const comp = competencies.find((c) => c.id === hover.comp);
    const dom = DOMS.find((d) => d.id === hover.dom);
    return { comp: comp?.label, dom, level: LEVEL_NAME[hover.level], def: levelDefs[hover.comp]?.[hover.dom]?.[idx(hover.level)]?.def };
  })();
  return (
    <>
      <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 600 }}>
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
                <td style={{ padding: "12px 14px", borderTop: "1px solid #F0F1F4", fontWeight: 800, fontSize: 12, color: INK }}>{c.label}</td>
                {DOMS.map((d) => {
                  const k = `${c.id}.${d.id}`;
                  const have = value[k] || "";
                  const oth = other ? other[k] || "" : "";
                  const differs = other && have && oth && have !== oth;
                  return (
                    <td key={d.id} style={{ padding: "12px 8px", borderTop: "1px solid #F0F1F4", background: differs ? "#FFF4E0" : "transparent" }}>
                      <div style={{ display: "flex", justifyContent: "center" }}>
                        <LevelSteps dom={d} have={have} need={req[k] || ""} other={oth} editable={editable}
                          onPick={(l) => onPick(k, have === l ? "" : l)}
                          onHover={(l) => setHover(l ? { comp: c.id, dom: d.id, level: l } : null)} />
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 11.5, color: "#6B7280", margin: "8px 4px 0" }}>
        <span><span style={{ display: "inline-block", width: 12, height: 10, border: `2px solid ${INK}`, borderRadius: 3, verticalAlign: "middle" }} /> ringed = what the role needs</span>
        {other && <span><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: AMBER, verticalAlign: "middle" }} /> {otherLabel}</span>}
        {other && <span><span style={{ display: "inline-block", width: 12, height: 10, background: "#FFF4E0", verticalAlign: "middle" }} /> ratings differ</span>}
      </div>
      <div style={{ minHeight: 54, marginTop: 10, background: hv ? "#fff" : "transparent", border: hv ? "1.5px solid #E5E7EB" : "1.5px dashed #E5E7EB", borderRadius: 12, padding: "10px 14px" }}>
        {hv ? (<>
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: hv.dom.color }}>{hv.comp} · {hv.dom.label} · {hv.level}</div>
          <div style={{ fontSize: 13.5, color: "#1F2937", marginTop: 4, lineHeight: 1.55 }}>{hv.def}</div>
        </>) : <div style={{ fontSize: 12.5, color: "#9CA3AF" }}>Hover over a step to read what that level looks like.</div>}
      </div>
    </>
  );
}

function DevBox({ value, onChange, readOnly }) {
  const f = (k, l, ph) => (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: INK, marginBottom: 4 }}>{l}</div>
      <textarea style={{ ...area, minHeight: 50 }} value={value[k] || ""} placeholder={ph} readOnly={readOnly}
        onChange={(e) => onChange({ ...value, [k]: e.target.value })} />
    </div>
  );
  return (<>
    {f("cells", "The one or two cells to move up next", "Which cells, from what level to what, and what you will do")}
    {f("jdi", "One JDI focus for the quarter", "Which box (see the JDI tab) and why it matters now")}
    {f("support", "Support needed from your lead", "Time, feedback, a project, training…")}
  </>);
}

function cellName(k, competencies) {
  const [c, d] = k.split(".");
  return `${competencies.find((x) => x.id === c)?.label || c} · ${DOMS.find((x) => x.id === d)?.label}`;
}

function History({ snaps, whoName, onOpen }) {
  if (!snaps.length) return <div style={{ fontSize: 12.5, color: "#9CA3AF" }}>Nothing saved yet.</div>;
  return (
    <div style={{ maxHeight: 280, overflowY: "auto" }}>
      {[...snaps].reverse().map((s) => (
        <button key={s.id} type="button" onClick={() => onOpen(s)} style={{ display: "flex", flexWrap: "wrap", width: "100%", gap: 10, alignItems: "baseline", border: "none", borderTop: "1px solid #F0F1F4", background: "transparent", padding: "7px 2px", textAlign: "left", cursor: "pointer", fontSize: 12.5 }}>
          <span style={{ minWidth: 150, color: "#6B7280" }}>{fmt(s.saved_at)}</span>
          <span style={{ fontWeight: 700, color: INK }}>{KIND_LABEL[s.kind]}{s.status === "submitted" ? " · submitted" : ""}</span>
          <span style={{ color: "#6B7280", marginLeft: "auto" }}>{s.roundLabel} · by {whoName(s)}</span>
        </button>
      ))}
    </div>
  );
}

function SnapView({ s, competencies, onClose }) {
  const d = s.data || {};
  return (
    <div style={{ ...card, borderColor: "#C7D4F5", background: "#FAFBFF" }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 8, gap: 8 }}>
        <div style={{ fontWeight: 800, color: INK, fontSize: 13 }}>{KIND_LABEL[s.kind]} · {s.roundLabel} · {fmt(s.saved_at)}</div>
        <button type="button" onClick={onClose} style={{ ...btn, marginLeft: "auto", padding: "4px 10px" }}>Close</button>
      </div>
      {d.ratings && <div style={{ fontSize: 12.5, lineHeight: 1.7 }}>{Object.entries(d.ratings).filter(([, v]) => v).map(([k, v]) => <span key={k} style={{ display: "inline-block", marginRight: 14 }}><strong>{cellName(k, competencies)}:</strong> {LEVEL_NAME[v]}</span>)}</div>}
      {d.reasons && Object.entries(d.reasons).filter(([, v]) => v).map(([k, v]) => <div key={k} style={{ fontSize: 12.5 }}><strong>{cellName(k, competencies)}:</strong> {v}</div>)}
      {["gap", "summary", "note", "text"].map((k) => d[k] ? <div key={k} style={{ fontSize: 12.5, whiteSpace: "pre-line", marginTop: 6 }}>{d[k]}</div> : null)}
      {d.dev && <div style={{ fontSize: 12.5, marginTop: 6, whiteSpace: "pre-line" }}><strong>Move up:</strong> {d.dev.cells || "–"}{"\n"}<strong>JDI focus:</strong> {d.dev.jdi || "–"}{"\n"}<strong>Support:</strong> {d.dev.support || "–"}</div>}
    </div>
  );
}

// ─── login ────────────────────────────────────────────────────────────────────
function Login({ onIn }) {
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!pass.trim()) return;
    setErr(""); setBusy(true);
    try {
      const token = await V.authToken(pass);
      const r = await api({ action: "login", token });
      const key = await V.keyFrom(pass, r.enc_salt);
      onIn({ ...r, key });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div style={{ maxWidth: 420, margin: "40px auto", background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 16, padding: 30, boxShadow: "0 8px 30px rgba(22,14,68,0.06)" }}>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", color: "#25BCBD", textTransform: "uppercase", marginBottom: 8 }}>Private</div>
      <h2 style={{ fontWeight: 900, fontSize: 21, color: INK, margin: "0 0 8px" }}>Assessment</h2>
      <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 18px", lineHeight: 1.6 }}>Enter your passphrase. Your own passphrase opens your own assessment. It is used only in this browser and is never sent anywhere.</p>
      <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()}
        placeholder="Passphrase" autoComplete="current-password"
        style={{ width: "100%", boxSizing: "border-box", padding: "11px 12px", fontSize: 14, border: "1.5px solid #D1D5DB", borderRadius: 9, marginBottom: 10, outline: "none" }} />
      <button type="button" onClick={go} disabled={busy} style={{ ...primary, width: "100%", padding: "11px 0", opacity: busy ? 0.7 : 1 }}>{busy ? "Opening…" : "Open"}</button>
      {err && <p style={{ color: RED, fontSize: 12.5, margin: "10px 0 0" }}>{err}</p>}
    </div>
  );
}

// ─── main ─────────────────────────────────────────────────────────────────────
export default function AssessSection({ competencies, levelDefs }) {
  const [auth, setAuth] = useState(null);
  const [st, setSt] = useState(null);
  const [err, setErr] = useState("");
  const dirtyRef = useRef(false);
  useEffect(() => {
    const h = (e) => { if (dirtyRef.current) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, []);

  const load = useCallback(async (a) => {
    try {
      const r = await api({ action: "state" }, a.session);
      const deks = {};
      const people = [];
      if (a.who.kind === "admin") {
        for (const p of r.people) {
          if (!p.wrapped) continue;
          const dek = await V.unwrapDek(a.key, p.wrapped);
          deks[p.id] = dek;
          people.push({ id: p.id, active: p.active, has_pass: p.has_pass, ...(await V.openJSON(dek.key, p.meta)) });
        }
      } else {
        const dek = await V.unwrapDek(a.key, a.dek_person);
        deks[r.me.id] = dek;
        people.push({ id: r.me.id, ...(await V.openJSON(dek.key, r.me.meta)) });
      }
      const rl = Object.fromEntries(r.rounds.map((x) => [x.id, x.label]));
      const snaps = [];
      for (const s of r.snapshots) {
        if (!deks[s.person_id]) continue;
        let data = null;
        try { data = await V.openJSON(deks[s.person_id].key, s.ct); } catch { /* unreadable */ }
        snaps.push({ ...s, ct: undefined, data, roundLabel: s.round_id ? rl[s.round_id] : "Between rounds" });
      }
      setSt({ rounds: r.rounds, admins: r.admins, people, deks, snaps });
    } catch (e) {
      setErr(e.message);
      if (/sign in/i.test(e.message)) { setAuth(null); setSt(null); }
    }
  }, []);

  useEffect(() => { if (auth) load(auth); }, [auth, load]);

  if (!auth) return <Login onIn={(a) => { setErr(""); setAuth(a); }} />;
  if (!st) return <div style={{ padding: 40, textAlign: "center", color: err ? RED : "#6B7280" }}>{err || "Opening…"}</div>;

  const openRound = st.rounds.find((r) => r.status === "open") || null;
  const whoName = (s) => s.saved_by_kind === "admin" ? (st.admins.find((a) => a.id === s.saved_by_id)?.label || "Admin") : (st.people.find((p) => p.id === s.saved_by_id)?.name || "Team member");
  const saveSnap = async (person_id, round_id, kind, status, obj) => {
    const ct = await V.sealJSON(st.deks[person_id].key, obj);
    await api({ action: "save", person_id, round_id, kind, status, ct }, auth.session);
    await load(auth);
  };
  const ctx = { st, auth, openRound, whoName, saveSnap, reload: () => load(auth), competencies, levelDefs, dirtyRef };

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <div>
          <h2 style={{ fontWeight: 900, fontSize: 22, color: INK, margin: "0 0 4px" }}>Assessment</h2>
          <div style={{ fontSize: 13, color: "#6B7280" }}>
            {openRound ? <>Round open: <strong style={{ color: INK }}>{openRound.label}</strong>{openRound.mode === "self" ? " · self-assessment only" : ""} (since {fmt(openRound.opened_at)})</> : "No round open. Drafts and notes can be saved any time."}
          </div>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 12.5, color: "#6B7280" }}>Signed in as <strong style={{ color: INK }}>{auth.who.kind === "admin" ? auth.who.label : st.people[0]?.name}</strong></span>
        <button type="button" onClick={() => {
          if (dirtyRef.current && !window.confirm("You have unsaved changes. Lock anyway? They will be lost.")) return;
          dirtyRef.current = false; setAuth(null); setSt(null); setErr("");
        }} style={btn}>Lock</button>
      </div>
      {err && <Banner tone="err">{err}</Banner>}
      {auth.who.kind === "admin" ? <AdminView ctx={ctx} setErr={setErr} /> : <PersonView key={openRound?.id || 0} ctx={ctx} setErr={setErr} />}
    </div>
  );
}

// ─── person view ──────────────────────────────────────────────────────────────
function PersonView({ ctx, setErr }) {
  const { st, openRound, whoName, saveSnap, competencies, levelDefs } = ctx;
  const me = st.people[0];
  const req = reqFor(me);
  const R = openRound?.id ?? null;
  const snaps = st.snaps;

  const selfOnly = openRound?.mode === "self";
  const selfSub = R ? isSubmitted(snaps, me.id, R, "self") : false;
  const leadSnap = R && !selfOnly ? latest(snaps, me.id, R, "lead", "submitted") : null;
  const revealed = !!(selfSub && leadSnap);

  const baseSelf = (R && latest(snaps, me.id, R, "self")) || latest(snaps, me.id, null, "self");
  const baseReflect = (R && latest(snaps, me.id, R, "reflect")) || latest(snaps, me.id, null, "reflect");
  const baseJournal = latest(snaps, me.id, null, "journal");
  const [ratings, setRatings] = useState(baseSelf?.data?.ratings || {});
  const [gap, setGap] = useState((R && latest(snaps, me.id, R, "reflect")?.data?.gap) || "");
  const [dev, setDev] = useState(baseReflect?.data?.dev || EMPTY_DEV);
  const [journal, setJournal] = useState(baseJournal?.data?.text || "");
  const baseGap = (R && latest(snaps, me.id, R, "reflect")?.data?.gap) || "";
  const dirty = (!(R && isSubmitted(snaps, me.id, R, "self")) && J(cleanR(ratings)) !== J(cleanR(baseSelf?.data?.ratings)))
    || gap !== baseGap || J(dev) !== J(baseReflect?.data?.dev || EMPTY_DEV) || journal !== (baseJournal?.data?.text || "");
  useReportDirty(ctx, dirty);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState("");
  const [view, setView] = useState(null);

  const lastAgreed = [...snaps].reverse().find((s) => s.kind === "agreed");
  const lead = leadSnap?.data || {};
  const diffs = revealed ? Object.keys(lead.ratings || {}).filter((k) => ratings[k] && lead.ratings[k] && ratings[k] !== lead.ratings[k]) : [];
  const higher = diffs.filter((k) => idx(ratings[k]) > idx(lead.ratings[k]));
  const lower = diffs.filter((k) => idx(ratings[k]) < idx(lead.ratings[k]));
  const locked = selfSub;
  // Self-assessment round: the gap is between your ratings and what your role needs.
  const roleBelow = selfOnly ? Object.keys(req).filter((k) => req[k] && ratings[k] && idx(ratings[k]) < idx(req[k])) : [];
  const roleAbove = selfOnly ? Object.keys(ratings).filter((k) => ratings[k] && (!req[k] || idx(ratings[k]) > idx(req[k]))) : [];

  const run = async (fn, msg) => { setBusy(true); setErr(""); setSaved(""); try { await fn(); setSaved(msg); } catch (e) { setErr(e.message); } setBusy(false); };
  const saveAll = () => run(async () => {
    if (!locked) await saveSnap(me.id, R, "self", "draft", { ratings });
    await saveSnap(me.id, R, "reflect", "draft", { gap, dev });
    if (journal !== (baseJournal?.data?.text || "")) await saveSnap(me.id, null, "journal", "draft", { text: journal });
  }, "Saved.");
  const submit = () => {
    const missing = Object.keys(req).filter((k) => req[k] && !ratings[k]).length;
    if (!window.confirm(`Submit your self-ratings for ${openRound.label}? They lock once submitted.${missing ? `\n\n${missing} cell(s) your role needs are still blank.` : ""}`)) return;
    run(async () => {
      await saveSnap(me.id, R, "self", "submitted", { ratings });
      await saveSnap(me.id, R, "reflect", "draft", { gap, dev });
    }, "Submitted.");
  };

  return (
    <div style={{ maxWidth: 980 }}>
      <div style={card}>
        <div style={{ fontWeight: 900, fontSize: 18, color: INK }}>{me.name}</div>
        <div style={{ fontSize: 13, color: "#6B7280" }}>{roleText(me)}</div>
        {me.role2 && <div style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>Two work streams: each ringed level is the higher of the two roles.</div>}
      </div>

      {!R && <Banner>No round is open. Rate yourself as a draft, write your development goals and keep notes whenever you like. When a round opens, your latest draft is where you start.</Banner>}
      {R && !selfSub && selfOnly && <Banner tone="warn">{openRound.label} is open. This quarter is a self-assessment: rate yourself, fill in the gap box and your development goals, then submit. Your ratings lock once submitted.</Banner>}
      {R && selfSub && selfOnly && <Banner tone="ok">You've submitted. Adi will go through it with you in your one-to-one; your agreed goals appear here after that.</Banner>}
      {R && !selfSub && !selfOnly && <Banner tone="warn">{openRound.label} is open. Rate yourself, then submit. Once you submit, your lead's ratings appear when they are ready.</Banner>}
      {R && selfSub && !selfOnly && !leadSnap && <Banner>You've submitted. Your lead hasn't rated yet; their ratings appear here once they do.</Banner>}
      {revealed && <Banner tone="ok">Your lead's ratings are in. Cells where you differ are highlighted, and the gap box below lists them.</Banner>}

      {lastAgreed && (
        <div style={{ ...card, background: "#F8FAFF" }}>
          <div style={label}>Agreed goals · {lastAgreed.roundLabel}</div>
          <DevBox value={lastAgreed.data?.dev || EMPTY_DEV} readOnly onChange={() => {}} />
          {lastAgreed.data?.summary && <div style={{ fontSize: 13, whiteSpace: "pre-line" }}>{lastAgreed.data.summary}</div>}
        </div>
      )}

      <div style={label}>{locked ? "Your ratings (submitted)" : "Your ratings"}</div>
      <RatingGrid competencies={competencies} levelDefs={levelDefs} req={req} value={ratings}
        other={revealed ? lead.ratings : null} otherLabel="your lead's rating" editable={!locked && !busy}
        onPick={(k, v) => setRatings({ ...ratings, [k]: v })} />

      {revealed && Object.values(lead.reasons || {}).some(Boolean) && (
        <div style={{ ...card, marginTop: 12 }}>
          <div style={label}>Your lead's reasons</div>
          {Object.entries(lead.reasons).filter(([, v]) => v).map(([k, v]) => (
            <div key={k} style={{ fontSize: 13, marginBottom: 4 }}><strong>{cellName(k, competencies)}</strong> ({LEVEL_NAME[lead.ratings[k]]}): {v}</div>
          ))}
        </div>
      )}

      {R && selfOnly && (
        <div style={{ ...card, marginTop: 12 }}>
          <div style={label}>Gap box</div>
          <div style={{ fontSize: 13, color: "#374151", marginBottom: 8, lineHeight: 1.6 }}>
            {roleBelow.length === 0 && roleAbove.length === 0 && <div>Compare your ratings with the ringed levels your role needs. The cells where you differ will be listed here.</div>}
            {roleAbove.length > 0 && <div><strong>Above what your role needs</strong>: {roleAbove.map((k) => cellName(k, competencies)).join(", ")}. Give a real example for each.</div>}
            {roleBelow.length > 0 && <div><strong>Below what your role needs</strong>: {roleBelow.map((k) => cellName(k, competencies)).join(", ")}. What is holding you back?</div>}
          </div>
          <textarea style={area} value={gap} onChange={(e) => setGap(e.target.value)} readOnly={locked} placeholder="Write about the cells listed above" />
        </div>
      )}

      {revealed && (
        <div style={{ ...card, marginTop: 12 }}>
          <div style={label}>Gap box</div>
          {diffs.length === 0 ? <div style={{ fontSize: 13, color: GREEN, marginBottom: 8 }}>You and your lead agree on every cell you both rated.</div> : (
            <div style={{ fontSize: 13, color: "#374151", marginBottom: 8, lineHeight: 1.6 }}>
              {higher.length > 0 && <div><strong>You rated higher</strong> on {higher.map((k) => cellName(k, competencies)).join(", ")}. Give a real example for each.</div>}
              {lower.length > 0 && <div><strong>You rated lower</strong> on {lower.map((k) => cellName(k, competencies)).join(", ")}. What is holding you back?</div>}
            </div>
          )}
          <textarea style={area} value={gap} onChange={(e) => setGap(e.target.value)} placeholder="Write about the cells listed above" />
        </div>
      )}

      <div style={{ ...card, marginTop: 12 }}>
        <div style={label}>Development goals (your draft)</div>
        <DevBox value={dev} onChange={setDev} />
      </div>

      <div style={card}>
        <div style={label}>My notes</div>
        <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 6 }}>Only you see these. Your weekly lines from the JDI page go well here; they become your examples at review time.</div>
        <textarea style={area} value={journal} onChange={(e) => setJournal(e.target.value)} placeholder="Date: situation, what I did, what I'd do next time" />
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <button type="button" onClick={saveAll} disabled={busy} style={primary}>{busy ? "Saving…" : "Save"}</button>
        {R && !selfSub && <button type="button" onClick={submit} disabled={busy} style={{ ...btn, borderColor: GREEN, color: GREEN }}>Submit self-ratings</button>}
        {saved && <span style={{ fontSize: 12.5, color: GREEN, fontWeight: 700 }}>{saved}</span>}
        <span style={{ fontSize: 12, color: "#9CA3AF" }}>Every save is kept with your name and the time.</span>
      </div>

      <div style={card}>
        <div style={label}>History</div>
        {view && <SnapView s={view} competencies={competencies} onClose={() => setView(null)} />}
        <History snaps={snaps} whoName={whoName} onOpen={setView} />
      </div>
    </div>
  );
}

// ─── admin view ───────────────────────────────────────────────────────────────
function AdminView({ ctx, setErr }) {
  const { st, openRound } = ctx;
  const [tab, setTab] = useState("people");
  const [pid, setPid] = useState(st.people[0]?.id);
  const R = openRound?.id ?? null;
  const people = st.people.filter((p) => p.active !== false);
  const chip = (txt, tone) => <span style={{ fontSize: 10, fontWeight: 800, borderRadius: 5, padding: "2px 6px", marginRight: 4, background: tone === "ok" ? "#E8F5EE" : tone === "warn" ? "#FFF4E0" : "#F3F4F6", color: tone === "ok" ? GREEN : tone === "warn" ? AMBER : "#6B7280" }}>{txt}</span>;
  return (
    <>
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[["people", "People"], ["admin", "Rounds and passphrases"]].map(([id, l]) => (
          <button key={id} type="button" onClick={() => { if (id !== tab && ctx.dirtyRef.current && !window.confirm(LEAVE_MSG)) return; setTab(id); }} style={{ ...btn, borderRadius: 999, background: tab === id ? INK : "#fff", color: tab === id ? "#fff" : "#374151", borderColor: tab === id ? INK : "#E5E7EB" }}>{l}</button>
        ))}
      </div>
      {tab === "admin" ? <AdminPage ctx={ctx} setErr={setErr} /> : (
        <div className="assess-grid" style={{ display: "grid", gridTemplateColumns: "minmax(200px, 240px) 1fr", gap: 18, alignItems: "start" }}>
          <div className="assess-people" style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, padding: 8, maxHeight: 720, overflowY: "auto" }}>
            {people.map((p) => {
              const active = p.id === pid;
              const s = R && isSubmitted(st.snaps, p.id, R, "self");
              const l = R && latest(st.snaps, p.id, R, "lead");
              const a = R && latest(st.snaps, p.id, R, "agreed");
              return (
                <button key={p.id} type="button" onClick={() => { if (p.id !== pid && ctx.dirtyRef.current && !window.confirm(LEAVE_MSG)) return; setPid(p.id); }} style={{ display: "block", width: "100%", textAlign: "left", border: "none", cursor: "pointer", background: active ? "#EEF2FF" : "transparent", borderRadius: 10, padding: "9px 11px", marginBottom: 2 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: INK }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: "#6B7280", marginTop: 1 }}>{roleText(p)}</div>
                  {R && <div style={{ marginTop: 4 }}>
                    {chip(s ? "Self ✓" : "Self", s ? "ok" : "")}
                    {openRound.mode !== "self" && chip(l?.status === "submitted" ? "Lead ✓" : l ? "Lead draft" : "Lead", l?.status === "submitted" ? "ok" : l ? "warn" : "")}
                    {chip(a ? "Agreed ✓" : "Agreed", a ? "ok" : "")}
                  </div>}
                </button>
              );
            })}
          </div>
          {pid && <PersonAdmin key={`${pid}-${R}`} ctx={ctx} pid={pid} setErr={setErr} />}
        </div>
      )}
      <style>{`.assess-grid > * { min-width: 0; } @media (max-width: 760px) { .assess-grid { grid-template-columns: 1fr !important; } .assess-people { max-height: 240px !important; } }`}</style>
    </>
  );
}

function PersonAdmin({ ctx, pid, setErr }) {
  const { st, auth, openRound, whoName, saveSnap, reload, competencies, levelDefs } = ctx;
  const p = st.people.find((x) => x.id === pid);
  const first = p.name.split(" ")[0];
  const req = reqFor(p);
  const R = openRound?.id ?? null;
  const snaps = st.snaps.filter((s) => s.person_id === pid);
  const leadBase = R ? latest(snaps, pid, R, "lead") : null;
  const selfR = R ? latest(snaps, pid, R, "self") : null;
  const selfDraft = latest(snaps, pid, null, "self");
  const selfShown = selfR || selfDraft;
  const selfOnly = openRound?.mode === "self";
  const L = selfOnly ? null : R; // round in which you rate
  const reflect = (R && latest(snaps, pid, R, "reflect")) || latest(snaps, pid, null, "reflect");
  const agreedBase = R ? latest(snaps, pid, R, "agreed") : null;
  const noteBase = latest(snaps, pid, null, "adminnote");

  const [ratings, setRatings] = useState(leadBase?.data?.ratings || {});
  const [reasons, setReasons] = useState(leadBase?.data?.reasons || {});
  const [agreedDev, setAgreedDev] = useState(agreedBase?.data?.dev || reflect?.data?.dev || EMPTY_DEV);
  const [summary, setSummary] = useState(agreedBase?.data?.summary || "");
  const [note, setNote] = useState(noteBase?.data?.note || "");
  const dirtyA = (L && (J(cleanR(ratings)) !== J(cleanR(leadBase?.data?.ratings)) || J(cleanR(reasons)) !== J(cleanR(leadBase?.data?.reasons))))
    || (R && (J(agreedDev) !== J(agreedBase?.data?.dev || reflect?.data?.dev || EMPTY_DEV) || summary !== (agreedBase?.data?.summary || "")))
    || note !== (noteBase?.data?.note || "");
  const [role, setRole] = useState(p.role || "");
  const [role2, setRole2] = useState(p.role2 || "");
  useReportDirty(ctx, !!dirtyA || role !== (p.role || "") || role2 !== (p.role2 || ""));
  const [pane, setPane] = useState("assess");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState("");
  const [view, setView] = useState(null);
  const [showSelf, setShowSelf] = useState(false);

  // Cells off the role requirement need a one-line reason; every Mastery cell needs two examples.
  const needReason = Object.keys(ratings).filter((k) => ratings[k] && (ratings[k] !== (req[k] || "") || ratings[k] === "M"));
  const run = async (fn, msg) => { setBusy(true); setErr(""); setSaved(""); try { await fn(); setSaved(msg); } catch (e) { setErr(e.message); } setBusy(false); };
  const saveLead = (status) => {
    if (status === "submitted") {
      const missing = needReason.filter((k) => !(reasons[k] || "").trim());
      if (missing.length) { setErr(`Add a reason (two examples for Mastery) for: ${missing.map((k) => cellName(k, competencies)).join(", ")}.`); return; }
    }
    run(() => saveSnap(pid, R, "lead", status, { ratings, reasons: Object.fromEntries(needReason.map((k) => [k, reasons[k] || ""])) }), status === "submitted" ? "Ratings submitted." : "Draft saved.");
  };
  const saveRole = () => run(async () => {
    const meta = await V.sealJSON(st.deks[pid].key, { name: p.name, role, role2: role && role2 && role2 !== role ? role2 : "", band: ROLE_REQ[role]?.band || "" });
    await api({ action: "update_meta", person_id: pid, meta }, auth.session);
    await reload();
  }, "Role saved.");
  const pill = (id, l) => <button key={id} type="button" onClick={() => setPane(id)} style={{ ...btn, padding: "6px 12px", borderRadius: 999, background: pane === id ? INK : "#fff", color: pane === id ? "#fff" : "#374151", borderColor: pane === id ? INK : "#E5E7EB" }}>{l}</button>;

  return (
    <div>
      <div style={{ ...card, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 18, color: INK }}>{p.name}</div>
          <div style={{ fontSize: 12.5, color: "#6B7280" }}>{roleText(p)}{p.has_pass ? "" : " · no passphrase issued yet"}</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
          {pill("assess", "Assessment")}{pill("notes", "Notes and role card")}{pill("history", "History")}
        </div>
      </div>
      {saved && <Banner tone="ok">{saved}</Banner>}

      {pane === "assess" && (<>
        {!R && <Banner>No round is open, so lead ratings can't be saved yet. Below is {first}'s latest draft. Open a round under "Rounds and passphrases".</Banner>}
        {R && selfOnly && <Banner tone={selfR?.status === "submitted" ? "ok" : "warn"}>
          Self-assessment round: no lead rating. {selfR?.status === "submitted" ? `Submitted on ${fmt(selfR.saved_at)}. After the one-to-one, save the agreed goals below.` : "Not submitted yet. Showing the latest draft."}
        </Banner>}
        {L && <Banner tone={leadBase?.status === "submitted" ? "ok" : "warn"}>
          {leadBase?.status === "submitted" ? `Your ratings for ${openRound.label} are submitted (${fmt(leadBase.saved_at)}). You can still edit and resubmit until the round closes.` : `Rate ${first} for ${openRound.label}. Any cell off the role requirement needs a one-line reason.`}
          {" "}{selfR?.status === "submitted" ? `${first} submitted self-ratings on ${fmt(selfR.saved_at)}.` : `${first} hasn't submitted self-ratings yet.`}
        </Banner>}

        <div style={{ display: "flex", alignItems: "center", marginBottom: 6, gap: 8 }}>
          <div style={{ ...label, marginBottom: 0 }}>{L ? "Your ratings" : selfR?.status === "submitted" ? `${first}'s submitted self-ratings` : `${first}'s draft self-ratings`}</div>
          {L && selfShown && <label style={{ marginLeft: "auto", fontSize: 12, color: "#6B7280" }}><input type="checkbox" checked={showSelf} onChange={(e) => setShowSelf(e.target.checked)} /> Show {first}'s self-ratings</label>}
        </div>
        <RatingGrid competencies={competencies} levelDefs={levelDefs} req={req}
          value={L ? ratings : (selfShown?.data?.ratings || {})}
          other={L && showSelf ? selfShown?.data?.ratings : null} otherLabel={`${first}'s self-rating`}
          editable={!!L && !busy} onPick={(k, v) => setRatings({ ...ratings, [k]: v })} />

        {L && needReason.length > 0 && (
          <div style={{ ...card, marginTop: 12 }}>
            <div style={label}>Reasons (one line each; Mastery needs two examples from two sources)</div>
            {needReason.map((k) => {
              const above = !req[k] || idx(ratings[k]) > idx(req[k]);
              return (
                <div key={k} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ minWidth: 260, fontSize: 12.5 }}><strong>{cellName(k, competencies)}</strong>: {LEVEL_NAME[ratings[k]]}, role needs {req[k] ? LEVEL_NAME[req[k]] : "none"} {ratings[k] === req[k] ? <span style={{ color: "#6B7280", fontWeight: 700 }}>(Mastery)</span> : <span style={{ color: above ? GREEN : RED, fontWeight: 700 }}>({above ? "above" : "below"})</span>}</span>
                  <input value={reasons[k] || ""} onChange={(e) => setReasons({ ...reasons, [k]: e.target.value })} placeholder={ratings[k] === "M" ? "Two examples, from two sources" : "What you saw"} style={{ flex: 1, minWidth: 200, padding: "7px 10px", fontSize: 13, borderRadius: 8, border: "1.5px solid #E5E7EB", fontFamily: "inherit" }} />
                </div>
              );
            })}
          </div>
        )}
        {L && (
          <div style={{ display: "flex", gap: 10, margin: "12px 0 16px" }}>
            <button type="button" onClick={() => saveLead("draft")} disabled={busy} style={btn}>Save draft</button>
            <button type="button" onClick={() => saveLead("submitted")} disabled={busy} style={primary}>{leadBase?.status === "submitted" ? "Resubmit" : "Submit ratings"}</button>
          </div>
        )}

        <div style={{ ...card, marginTop: R ? 0 : 12 }}>
          <div style={label}>{first}'s gap box and development draft</div>
          {reflect ? (<>
            {reflect.data?.gap && <div style={{ fontSize: 13, whiteSpace: "pre-line", marginBottom: 8 }}><strong>Gap box:</strong> {reflect.data.gap}</div>}
            <DevBox value={reflect.data?.dev || EMPTY_DEV} readOnly onChange={() => {}} />
            <div style={{ fontSize: 11.5, color: "#9CA3AF" }}>Saved {fmt(reflect.saved_at)} by {whoName(reflect)}</div>
          </>) : <div style={{ fontSize: 12.5, color: "#9CA3AF" }}>Nothing written yet.</div>}
        </div>

        {R && (
          <div style={card}>
            <div style={label}>Agreed development goals (after your one-to-one)</div>
            <DevBox value={agreedDev} onChange={setAgreedDev} />
            <textarea style={area} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder={`Short summary of the conversation (${first} will see this)`} />
            <div style={{ display: "flex", gap: 10, marginTop: 8, alignItems: "center" }}>
              <button type="button" onClick={() => run(() => saveSnap(pid, R, "agreed", "draft", { dev: agreedDev, summary }), "Agreed goals saved.")} disabled={busy} style={primary}>Save agreed goals</button>
              {agreedBase && <span style={{ fontSize: 11.5, color: "#9CA3AF" }}>Last saved {fmt(agreedBase.saved_at)}</span>}
            </div>
          </div>
        )}
      </>)}

      {pane === "notes" && (<>
        <div style={card}>
          <div style={label}>Role (add a second role for someone with two work streams; each cell then needs the higher of the two)</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1.5px solid #E5E7EB", fontFamily: "inherit", fontSize: 13 }}>
              <option value="">No role yet</option>
              {TITLES.map((t) => <option key={t} value={t}>{ROLE_REQ[t].band} · {t}</option>)}
            </select>
            <select value={role2} onChange={(e) => setRole2(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1.5px solid #E5E7EB", fontFamily: "inherit", fontSize: 13 }}>
              <option value="">No second role</option>
              {TITLES.map((t) => <option key={t} value={t}>{ROLE_REQ[t].band} · {t}</option>)}
            </select>
            {(role !== (p.role || "") || role2 !== (p.role2 || "")) && <button type="button" onClick={saveRole} disabled={busy} style={primary}>Save role</button>}
          </div>
        </div>
        <div style={card}>
          <div style={label}>Your private note (never shown to {first})</div>
          <textarea style={{ ...area, minHeight: 100 }} value={note} onChange={(e) => setNote(e.target.value)} />
          <div style={{ display: "flex", gap: 10, marginTop: 8, alignItems: "center" }}>
            <button type="button" onClick={() => run(() => saveSnap(pid, null, "adminnote", "draft", { note, card: noteBase?.data?.card || null }), "Note saved.")} disabled={busy} style={primary}>Save note</button>
            {noteBase && <span style={{ fontSize: 11.5, color: "#9CA3AF" }}>Last saved {fmt(noteBase.saved_at)} by {whoName(noteBase)}</span>}
          </div>
        </div>
        <RoleCard card={noteBase?.data?.card} />
      </>)}

      {pane === "history" && (
        <div style={card}>
          <div style={label}>Every save, newest first (personal notes stay private to {first})</div>
          {view && <SnapView s={view} competencies={competencies} onClose={() => setView(null)} />}
          <History snaps={snaps} whoName={whoName} onOpen={setView} />
        </div>
      )}
    </div>
  );
}

function AdminPage({ ctx, setErr }) {
  const { st, auth, openRound, reload } = ctx;
  const [busy, setBusy] = useState(false);
  const [newLabel, setNewLabel] = useState(() => {
    const d = new Date(); const m = d.getMonth(); const y = d.getFullYear();
    const fy = m >= 3 ? y : y - 1; const q = m >= 3 ? Math.floor((m - 3) / 3) + 1 : 4;
    return `Q${q} ${fy}-${String(fy + 1).slice(2)}`;
  });
  const [issued, setIssued] = useState(null);
  const [selfOnlyNew, setSelfOnlyNew] = useState(false);
  const [np, setNp] = useState({ name: "", role: "" });
  const run = async (fn) => { setBusy(true); setErr(""); try { await fn(); await reload(); } catch (e) { setErr(e.message); } setBusy(false); };

  const issue = (p) => {
    if (p.has_pass && !window.confirm(`Reset ${p.name}'s passphrase? Their current one stops working.`)) return;
    run(async () => {
      const pass = V.newPassphrase();
      const salt = V.newSalt();
      const k = await V.keyFrom(pass, salt);
      const dek_person = await V.wrapDek(k, st.deks[p.id].raw);
      await api({ action: "set_pass", person_id: p.id, token: await V.authToken(pass), enc_salt: salt, dek_person }, auth.session);
      setIssued({ name: p.name, pass });
    });
  };
  const revoke = (p) => window.confirm(`Turn off ${p.name}'s passphrase? They can't open their assessment until you issue a new one.`) && run(() => api({ action: "revoke_pass", person_id: p.id }, auth.session));
  const addPerson = () => run(async () => {
    if (!np.name.trim()) throw new Error("Add a name first.");
    const dek = await V.newDek();
    const meta = await V.sealJSON(dek.key, { name: np.name.trim(), role: np.role, band: ROLE_REQ[np.role]?.band || "" });
    await api({ action: "add_person", meta, wrapped: await V.wrapDek(auth.key, dek.raw) }, auth.session);
    setNp({ name: "", role: "" });
  });
  const done = (rid, kind) => st.people.filter((p) => isSubmitted(st.snaps, p.id, rid, kind)).length;
  const input = { padding: "8px 10px", borderRadius: 8, border: "1.5px solid #E5E7EB", fontSize: 13, fontFamily: "inherit" };

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={card}>
        <div style={label}>Rounds</div>
        {openRound ? (
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ fontSize: 13.5 }}><strong>{openRound.label}</strong> is open{openRound.mode === "self" ? " (self-assessment only)" : ""} · {done(openRound.id, "self")} of {st.people.length} self-ratings{openRound.mode === "self" ? "" : ` and ${done(openRound.id, "lead")} of ${st.people.length} lead ratings`} submitted</span>
            <button type="button" disabled={busy} style={{ ...btn, marginLeft: "auto", borderColor: RED, color: RED }}
              onClick={() => window.confirm(`Close ${openRound.label}? Everything in it becomes read-only.`) && run(() => api({ action: "close_round", id: openRound.id }, auth.session))}>Close round</button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} style={input} />
            <label style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}><input type="checkbox" checked={selfOnlyNew} onChange={(e) => setSelfOnlyNew(e.target.checked)} /> Self-assessment only (I won't rate this round)</label>
            <button type="button" disabled={busy} style={primary} onClick={() => window.confirm(selfOnlyNew ? `Open "${newLabel}" as a self-assessment round? Everyone rates themselves and submits; you don't rate.` : `Open the round "${newLabel}"? Rate everyone first: the team sees your ratings only after they submit their own.`) && run(() => api({ action: "open_round", label: newLabel, mode: selfOnlyNew ? "self" : "full" }, auth.session))}>Open round</button>
          </div>
        )}
        {st.rounds.some((r) => r.status === "closed") && (
          <div style={{ marginTop: 10, fontSize: 12.5, color: "#6B7280" }}>
            Past rounds: {st.rounds.filter((r) => r.status === "closed").map((r) => `${r.label} (closed ${fmt(r.closed_at)})`).join(" · ")}
          </div>
        )}
      </div>

      {issued && (
        <div style={{ ...card, borderColor: GREEN, background: "#F3FBF6" }}>
          <div style={label}>New passphrase for {issued.name}</div>
          <div style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: INK, margin: "4px 0 8px" }}>{issued.pass}</div>
          <div style={{ fontSize: 12.5, color: "#374151", marginBottom: 8 }}>Shown once. Copy it and send it to {issued.name.split(" ")[0]} privately. Any older passphrase for them no longer works.</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" style={btn} onClick={() => navigator.clipboard?.writeText(issued.pass)}>Copy</button>
            <button type="button" style={btn} onClick={() => setIssued(null)}>Done</button>
          </div>
        </div>
      )}

      <div style={card}>
        <div style={label}>People and passphrases</div>
        {st.people.map((p) => (
          <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0", borderTop: "1px solid #F0F1F4", flexWrap: "wrap" }}>
            <span style={{ minWidth: 170, fontWeight: 700, fontSize: 13, color: INK }}>{p.name}</span>
            <span style={{ fontSize: 12, color: "#6B7280", minWidth: 220, flex: 1 }}>{roleText(p)}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: p.has_pass ? GREEN : "#9CA3AF" }}>{p.has_pass ? "Passphrase issued" : "No passphrase"}</span>
            <span style={{ display: "flex", gap: 6 }}>
              <button type="button" disabled={busy} style={{ ...btn, padding: "5px 10px" }} onClick={() => issue(p)}>{p.has_pass ? "Reset" : "Issue"}</button>
              {p.has_pass && <button type="button" disabled={busy} style={{ ...btn, padding: "5px 10px" }} onClick={() => revoke(p)}>Turn off</button>}
            </span>
          </div>
        ))}
      </div>

      <div style={card}>
        <div style={label}>Add a person</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} placeholder="Full name" style={input} />
          <select value={np.role} onChange={(e) => setNp({ ...np, role: e.target.value })} style={input}>
            <option value="">No role yet</option>
            {TITLES.map((t) => <option key={t} value={t}>{ROLE_REQ[t].band} · {t}</option>)}
          </select>
          <button type="button" disabled={busy} style={primary} onClick={addPerson}>Add</button>
        </div>
      </div>
    </div>
  );
}

// ─── role card (admin only) ───────────────────────────────────────────────────
const QUARTERS = ["Q1 (Apr-Jun)", "Q2 (Jul-Sep)", "Q3 (Oct-Dec)", "Q4 (Jan-Mar)"];
function Block({ title, children }) {
  return (
    <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 12, padding: "12px 16px", marginBottom: 10 }}>
      <div style={label}>{title}</div>
      <div style={{ fontSize: 13, color: "#1F2937", lineHeight: 1.6, whiteSpace: "pre-line" }}>{children}</div>
    </div>
  );
}
function RoleCard({ card: c }) {
  if (!c) return <div style={{ ...card, borderStyle: "dashed", textAlign: "center", color: "#6B7280", fontSize: 13 }}>No role card for this person yet.</div>;
  const two = (a) => (a || []).filter((x) => x && x.trim()).join("\n");
  return (
    <div>
      <div style={{ fontSize: 12.5, color: "#6B7280", margin: "0 0 10px" }}>
        Role card (from the sheet). {c.kra_link ? <a href={c.kra_link} target="_blank" rel="noreferrer" style={{ color: "#3663AD", fontWeight: 700 }}>{c.kra_label || "Open KRA"}</a> : <strong>{c.kra_label}</strong>}
      </div>
      {c.strategy && <Block title="From the 2026 strategy map">{c.strategy}</Block>}
      {c.accountable && <Block title="Accountable for">{c.accountable.replace(/^Accountable for(\s*\(sub-KRA areas\))?:\n?/, "")}</Block>}
      {c.kra && <Block title="KRA detail">{c.kra}</Block>}
      {c.metrics && <Block title="Metrics and targets">{c.metrics}</Block>}
      <Block title="Quarterly reviews">
        {QUARTERS.map((q, i) => (
          <div key={q} style={{ display: "flex", gap: 10, padding: "4px 0", borderTop: i ? "1px solid #F0F1F4" : "none" }}>
            <span style={{ minWidth: 92, fontWeight: 700, color: INK }}>{q}</span>
            <span style={{ color: c.q?.[i] ? "#1F2937" : "#9CA3AF" }}>{c.q?.[i] || "Not yet"}</span>
          </div>
        ))}
      </Block>
      {two(c.overlaps) && <Block title="Overlaps">{two(c.overlaps)}</Block>}
      {two(c.gaps) && <Block title="Gaps">{two(c.gaps)}</Block>}
    </div>
  );
}
