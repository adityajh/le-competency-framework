import { useState } from "react";
import AssessSection from "./Assess.jsx";
import DesignationsSection from "./Designations.jsx";

// ─── DOMAINS ──────────────────────────────────────────────────────────────────
const DOMAINS = [
  { id: "deliver", label: "DELIVER", subtitle: "Program Impact",  color: "#0d9488", bg: "#E6F7F6" },
  { id: "build",   label: "BUILD",   subtitle: "IP + Systems",    color: "#3663AD", bg: "#EBF1FA" },
  { id: "grow",    label: "GROW",    subtitle: "Revenue + Trust", color: "#6366f1", bg: "#EEEEFF" },
];

// ─── LEVEL META ───────────────────────────────────────────────────────────────
// DELIVER, BUILD, GROW: three levels each, Entry / Proficient / Mastery (Dec 2026).
// "Basic Reliability" was retired: it now reads as below Entry, a red flag.
const DOMAIN_LEVELS = {
  deliver: [
    { label: "Entry",    color: "#0d9488", summary: "Delivers their own work to the agreed standard, with guidance. Takes about a year to close a development gap." },
    { label: "Proficient",             color: "#047857", summary: "Delivers results from start to end on their own and steps in before being asked. Uses their lead for deep thinking, not reminders. Closes a development gap in about six months." },
    { label: "Mastery",   color: "#065F46", summary: "Sets the standard others work to. Trains, supports and checks until others reach it, and keeps raising it. Results hold beyond their own work." },
  ],
  build: [
    { label: "Entry",     color: "#93A8D4", summary: "Makes pieces others can reuse, like a template, a checklist or notes. Works from a clear request." },
    { label: "Proficient", color: "#3663AD", summary: "Checks what users need and what already exists before building. Builds the complete kit on their own, walks users through it, and it gets used without their help." },
    { label: "Mastery",   color: "#1E3A72", summary: "Picks what is most worth building. What they build is used across LE, improves from feedback and real use, and shows measured benefit. Others build on it." },
  ],
  grow: [
    { label: "Entry",       color: "#A78BFA", summary: "Has a target for relationships and opportunities. Makes new contacts in partner organisations and turns them into projects, apprenticeships, referrals or leads." },
    { label: "Proficient",  color: "#6366f1", summary: "Has a revenue target for LE's current offers. Takes the lead with contacts, steers conversations and brings them to a decision. Builds and closes their own pipeline." },
    { label: "Mastery", color: "#3730A3", summary: "Owns the full pipeline and business target for an area. Brings the right LE people in at the right time and turns relationships into revenue or delivery. Grows beyond today's business through new senior relationships, markets or offers." },
  ],
};

// Below Entry: a red flag, not a level. Approved wording, 16 Dec 2026.
const BELOW_ENTRY = {
  deliver: "Needs reminders to finish routine work. Quality drops when no one checks.",
  build: "Does the work but leaves nothing others can reuse.",
  grow: "Does not yet work on outside relationships or new business.",
};

// ─── LEVEL DEFINITIONS (per competency × domain) ─────────────────────────────
const LEVEL_DEFS = {
  execution: {
    deliver: [
      { label: "Entry", def: "Finishes their own work on time and to standard. Solves routine problems with guidance." },
      { label: "Proficient", def: "Plans ahead and spots risks early, and acts on them without being asked. Runs a module, project or cycle from start to end without reminders." },
      { label: "Mastery", def: "Sets how work is done in their area and trains others in it. Others follow it, and quality holds when they are away." },
    ],
    build: [
      { label: "Entry", def: "Writes down how they work, like a checklist or template, so others can reuse it." },
      { label: "Proficient", def: "Checks what users need and what already exists, then builds on their own a complete kit, like an SOP, checklist and tracker. Walks users through it; they have run it without their help." },
      { label: "Mastery", def: "Their systems are used across teams. Improves them from feedback and real use, version by version, and shows what each version saves or improves." },
    ],
    grow: [
      { label: "Entry", def: "Follows up with partners and contacts as agreed. Notes the next step each time." },
      { label: "Proficient", def: "Follows up on their own, without reminders. Every lead and partner has a clear next step." },
      { label: "Mastery", def: "Sets up the follow-up process for a new channel or market, and proves it works with the first partners or students it brings." },
    ],
  },
  leadership: {
    deliver: [
      { label: "Entry", def: "Holds a group to clear standards, with guidance." },
      { label: "Proficient", def: "Gets results by coaching, not doing. Trains and supports people, checks they can do it, then lets them try before stepping in." },
      { label: "Mastery", def: "Sets direction and standards that teams beyond their own follow, and keeps raising them. Shows the way, inspires others and takes in their ideas." },
    ],
    build: [
      { label: "Entry", def: "Coordinates people in their work area and writes down agreements. Brings hard calls to their lead." },
      { label: "Proficient", def: "Sets up their work area so it runs: clear owners, clear priorities and regular reviews. Holds people to what they agreed." },
      { label: "Mastery", def: "Grows the next leader: trains, monitors and keeps raising their standard. The people they developed run things their way without them." },
    ],
    grow: [
      { label: "Entry", def: "Represents LE at events, school visits, and parent and partner meetings, after a briefing. People they meet want to continue the conversation." },
      { label: "Proficient", def: "Takes the lead in outside conversations, steers them and manages the energy in the room. Gets a clear yes or no from the right partners and collaborators." },
      { label: "Mastery", def: "Builds their own relationships with senior leaders outside LE and leads those conversations for LE. Brings colleagues into them and adapts to their ideas, so the relationships don't depend on them alone." },
    ],
  },
  ip: {
    deliver: [
      { label: "Entry", def: "Notes what worked and what didn't after each run. Makes small improvements next time." },
      { label: "Proficient", def: "Uses and adapts LE's tools and rubrics to get the expected result each run. Shares fixes with the owner." },
      { label: "Mastery", def: "Writes down their way of running a module or workflow and trains others in it until it becomes the standard. Quality holds across cohorts and people." },
    ],
    build: [
      { label: "Entry", def: "Creates pieces others can use, like a template, guide, session plan or marketing asset. Works from a clear request." },
      { label: "Proficient", def: "Checks it is needed: gets feedback, looks at how people work and what already exists. Then builds on their own a complete kit, like a playbook, materials or a campaign, and walks others through it until they run it fully without them." },
      { label: "Mastery", def: "Picks what is most worth building. Their kits are used across LE, improve from real use and feedback, and show measured benefit; others build on them." },
    ],
    grow: [
      { label: "Entry", def: "Adapts LE's stories and materials to each audience, and uses them to open conversations that lead to opportunities." },
      { label: "Proficient", def: "Uses and improves pitch material, like scripts, answers to common doubts and proof, so conversations reach a clear decision." },
      { label: "Mastery", def: "Creates the proof and message for a new market or offer, like case studies or a pitch others use." },
    ],
  },
  bd: {
    deliver: [
      { label: "Entry", def: "Delivers partner work as agreed and updates the partner on time." },
      { label: "Proficient", def: "Runs a partner project from start to end. The partner comes back or refers others." },
      { label: "Mastery", def: "Plans partner work so partners renew, refer and grow with LE. Sets the standard for partner work." },
    ],
    build: [
      { label: "Entry", def: "Keeps a tracker of leads, partners and follow-ups that others can use." },
      { label: "Proficient", def: "Builds and runs an outreach playbook shaped by what the team needs, and trains the team in it. Others can run it, and it delivers agreed results." },
      { label: "Mastery", def: "Improves the outreach system version by version, based on what the team and partners need next, until partnerships run as steady channels without them." },
    ],
    grow: [
      { label: "Entry", def: "Runs outreach and first conversations that bring in opportunities, with guidance. Checks fit using LE's criteria." },
      { label: "Proficient", def: "Grows their own pipeline through network and outreach. Takes each conversation forward to a decision, picks the right fit and converts current offers." },
      { label: "Mastery", def: "Opens a new market, channel or type of partner for LE. Brings in the right LE people at the right time and owns the revenue it brings." },
    ],
  },
  commercial: {
    deliver: [
      { label: "Entry", def: "Plans work within the agreed budget and time. Flags overruns and waste early." },
      { label: "Proficient", def: "Uses cost, time and capacity numbers to make delivery decisions on their own." },
      { label: "Mastery", def: "Owns the cost and capacity of delivery for their area. Leadership decides on growth using their numbers." },
    ],
    build: [
      { label: "Entry", def: "Weighs effort against value before building something, with guidance." },
      { label: "Proficient", def: "Builds what gives the most return, and shows how it cuts cost or rework." },
      { label: "Mastery", def: "Improves what they built, version by version, so each is worth more to LE: new revenue, more value for users, or less cost. Shows the gain each time." },
    ],
    grow: [
      { label: "Entry", def: "Knows LE's fees, costs and margins. Shapes the terms of the opportunities they bring in (fees, scope, timeline) and proposes a deal; their lead approves it." },
      { label: "Proficient", def: "Tests offers and conversion in their pipeline. Closes negotiations within agreed limits and owns the result." },
      { label: "Mastery", def: "Designs the pricing and business model for a new offer or market, forecasts it, and owns the commercial results." },
    ],
  },
  stakeholder: {
    deliver: [
      { label: "Entry", def: "Knows the students, parents and partners they work with and what each needs. Keeps them engaged as the stakeholder plan sets out: regular updates, clear answers. Takes hard cases to their lead." },
      { label: "Proficient", def: "Understands what each stakeholder needs and keeps them engaged, working to the stakeholder plan without reminders. Spots a situation turning difficult and takes the lead; handles escalations on their own, keeping trust." },
      { label: "Mastery", def: "Writes the stakeholder plan for their area: who needs what, how often, and how engagement is measured, like parent and student NPS. Steps into hard situations early, and trains others to engage and handle difficult conversations themselves." },
    ],
    build: [
      { label: "Entry", def: "Asks stakeholders what they need and expect, and writes it down. Shares clear updates and records agreements." },
      { label: "Proficient", def: "Understands what each stakeholder group needs, gets their feedback, and plans around it. Starts the conversations their work needs and gets agreement on direction early, so there are fewer surprises." },
      { label: "Mastery", def: "Sets direction with stakeholders, bringing different needs into one plan they commit to. Builds review routines that keep it current, and other teams use them." },
    ],
    grow: [
      { label: "Entry", def: "Builds contacts in partner organisations and learns what they need. Keeps promises and replies within one working day." },
      { label: "Proficient", def: "Earns the trust of decision-makers in new and existing accounts. Steers conversations, shapes proposals around their needs and brings them to a decision." },
      { label: "Mastery", def: "Opens relationships with senior leaders LE has no link to and understands what their organisation needs. Brings the right LE people in at the right time, hands over the day-to-day, and keeps every stakeholder connected, so the partnership lasts without them." },
    ],
  },
};

// ─── COMPETENCIES ─────────────────────────────────────────────────────────────
const COMPETENCIES = [
  {
    id: "execution", label: "EXECUTION FOCUS",
    intensity: { deliver: 3, build: 3, grow: 3 },
    description: { deliver: "Runs tight sessions, resolves blockers fast, maintains consistency under pressure.", build: "Ships playbooks, templates, SOPs on schedule. Doesn't wait for perfect conditions.", grow: "Moves BD pipeline forward — follows up, closes loops, tracks momentum." },
    jdi: ["Recognise", "Initiative", "Self-assurance"],
  },
  {
    id: "leadership", label: "LEADERSHIP",
    intensity: { deliver: 3, build: 2, grow: 2 },
    description: { deliver: "Holds the room, navigates difficult student dynamics, sets the standard.", build: "Defines systems that others can run. Raises IP quality through critique and iteration.", grow: "Leads partner conversations, represents LE with authority and credibility." },
    jdi: ["Self-awareness", "Range of influence", "Self-assurance"],
  },
  {
    id: "ip", label: "IP DEVELOPMENT",
    intensity: { deliver: 2, build: 3, grow: 1 },
    description: { deliver: "Applies IP to real programs; captures learnings to improve it.", build: "Creates frameworks, rubrics, and tools that encode LE's methodology. The core.", grow: "Uses IP as a trust asset in external conversations and proposals." },
    jdi: ["Framing", "Recognise", "Analytical rigour"],
  },
  {
    id: "bd", label: "BUSINESS DEVELOPMENT",
    intensity: { deliver: 1, build: 1, grow: 3 },
    description: { deliver: "Connects student work to BD outcomes — projects as proof for partners.", build: "Identifies what systems are needed to scale BD. Builds pipeline infrastructure.", grow: "Generates qualified leads, nurtures relationships, closes partnerships and enrolments." },
    jdi: ["Environmental radar", "Range of influence", "Initiative"],
  },
  {
    id: "commercial", label: "COMMERCIAL ACUMEN",
    intensity: { deliver: 1, build: 2, grow: 3 },
    description: { deliver: "Makes program decisions with commercial implications in mind.", build: "Builds tools that encode commercial logic — pricing, unit economics, cost models.", grow: "Negotiates, prices, and structures deals. Understands what drives margin." },
    jdi: ["Analytical rigour", "Aspiration", "Framing"],
  },
  {
    id: "stakeholder", label: "STAKEHOLDER MANAGEMENT",
    intensity: { deliver: 3, build: 2, grow: 3 },
    description: { deliver: "Manages student, parent and partner expectations through the program lifecycle.", build: "Communicates IP decisions to internal team; gets buy-in for changes.", grow: "Builds and maintains trust with external stakeholders — partners, alumni, prospects." },
    jdi: ["Environmental radar", "Self-awareness", "Range of influence"],
  },
];

// ─── ROLE PRESETS ─────────────────────────────────────────────────────────────
const PRESETS = [
  { label: "CEO",                    deliver: 35, build: 25, grow: 40 },
  { label: "Business Director",      deliver: 30, build: 20, grow: 50 },
  { label: "Marketing Manager",      deliver: 20, build: 25, grow: 55 },
  { label: "Sales Manager",          deliver: 20, build: 10, grow: 70 },
  { label: "As. Program Director",   deliver: 55, build: 30, grow: 15 },
  { label: "Facilitator",            deliver: 70, build: 20, grow: 10 },
  { label: "Student Growth Manager", deliver: 60, build: 15, grow: 25 },
  { label: "Admin Manager",          deliver: 45, build: 45, grow: 10 },
  { label: "Video Manager",          deliver: 30, build: 60, grow: 10 },
];

const DEFAULT_COMP_WEIGHTS = { execution: 17, leadership: 17, ip: 17, bd: 17, commercial: 16, stakeholder: 16 };

// ─── JDI DATA ─────────────────────────────────────────────────────────────────
const JDI_BOXES = [
  { dim: "Judgement", color: "#0d9488", soft: "#E6F7F6", boxes: [
    { name: "Recognise", short: "Spot and resolve",
      means: "Sees what is really going on, here and now, and gets to the root of it.",
      atLE: "Notices a cohort losing energy and checks why before changing the plan. Asks \"is this needed?\" before building anything.",
      not: "Fixes symptoms. Builds because building is easy.",
      ask: ["What problem did you spot early this month?", "How did you check it was the real problem?"] },
    { name: "Analytical rigour", short: "Accuracy and zoom in, zoom out",
      means: "Gets the facts and numbers right, and moves between the detail and the big picture (zoom in, zoom out).",
      atLE: "Checks scan, attendance and NPS data before a decision. Keeps trackers accurate, then steps back to ask what the numbers mean for the cohort.",
      not: "Decides from one loud example. Lost in detail, or only talks big picture.",
      ask: ["What data changed your mind recently?", "What does this detail mean for the bigger picture?"] },
    { name: "Framing", short: "Articulate and envision",
      means: "Says clearly what matters and where it is heading.",
      atLE: "Explains a module's purpose in one line. Writes a proposal a parent or partner understands the first time.",
      not: "Long explanations with no point of view. No picture of what good looks like next year.",
      ask: ["Can you say this in two sentences?", "What does this look like a year from now?"] },
  ]},
  { dim: "Drive", color: "#3663AD", soft: "#EBF1FA", boxes: [
    { name: "Aspiration", short: "Achievement and purpose",
      means: "Wants to achieve, for a purpose bigger than themselves.",
      atLE: "Sets a stretch target and ties it to what students get out of it.",
      not: "Does the minimum. Ambition only about their own title.",
      ask: ["What are you aiming for this quarter?", "Why does it matter for students?"] },
    { name: "Initiative", short: "Ownership and challenge",
      means: "Moves before being asked, and steps out of their comfort zone.",
      atLE: "Takes the lead on a hard parent conversation. Starts the relationship their work needs without waiting to be connected.",
      not: "Waits for reminders. Escalates what they could solve themselves.",
      ask: ["What did you start this quarter that nobody asked for?", "What did you try that felt uncomfortable?"] },
    { name: "Self-assurance", short: "Confidence and resilience",
      means: "Confident enough to act, and bounces back when it goes wrong.",
      atLE: "Holds a standard when a student pushes back. Recovers from a session that failed and runs the next one well.",
      not: "Needs approval for every step. Takes a setback personally for days.",
      ask: ["What went wrong recently?", "What did you do the next day?"] },
  ]},
  { dim: "Influence", color: "#6366f1", soft: "#EEEEFF", boxes: [
    { name: "Self-awareness", short: "Insight and responsiveness",
      means: "Knows their strengths and gaps, and does something about them.",
      atLE: "Asks for feedback after a session and changes what they do. Knows when to hand over or ask for help.",
      not: "Defensive about feedback. Repeats the same mistake.",
      ask: ["What feedback did you act on this month?", "Where do you need help right now?"] },
    { name: "Environmental radar", short: "Reads people and the room",
      means: "Reads people one to one, and reads the room.",
      atLE: "Notices a quiet student or a tense meeting and adjusts. Senses when a partner is losing interest.",
      not: "Sticks to the plan after the room has moved on. Surprised by how people react.",
      ask: ["What did you notice in a room last week that others missed?", "Who is losing interest, and how can you tell?"] },
    { name: "Range of influence", short: "Personal impact and breadth of styles",
      means: "Leaves an impression and adapts their style to the audience, bringing people along.",
      atLE: "Speaks differently to a principal, a parent and a 17-year-old, and lands with each. Trains a colleague until they can run it.",
      not: "One style for everyone. Gets agreement only through authority.",
      ask: ["Who did you bring round this month?", "How did you change your approach for them?"] },
  ]},
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function BelowEntryNote({ d }) {
  return (
    <div style={{ marginTop: 12, fontSize: 11.5, lineHeight: 1.5, color: "#4B5563", background: "#F3F4F6", borderRadius: 8, padding: "6px 10px" }}>
      <strong>Below Entry (red flag):</strong> {BELOW_ENTRY[d.id]}
    </div>
  );
}

function Dots({ count, color, size = 8 }) {
  return (
    <div style={{ display: "flex", gap: 3, justifyContent: "center" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ width: size, height: size, borderRadius: "50%", background: i < count ? color : "#D1D5DB" }} />
      ))}
    </div>
  );
}

function constrainSlider(weights, changedId, newVal) {
  const keys = Object.keys(weights);
  const others = keys.filter(k => k !== changedId);
  const remaining = 100 - newVal;
  const otherTotal = others.reduce((s, k) => s + weights[k], 0);
  const next = { ...weights, [changedId]: newVal };
  if (otherTotal === 0) {
    const each = Math.floor(remaining / others.length);
    others.forEach((k, i) => { next[k] = i < others.length - 1 ? each : remaining - each * (others.length - 1); });
  } else {
    others.forEach(k => { next[k] = Math.round((weights[k] / otherTotal) * remaining); });
    const total = Object.values(next).reduce((s, v) => s + v, 0);
    if (total !== 100) next[others[others.length - 1]] += (100 - total);
  }
  return next;
}

// ─── GRID ─────────────────────────────────────────────────────────────────────
function Grid({ weights, onSelect, selected }) {
  return (
    <div style={{ overflowX: "auto" }}>
      {/* Pathway banner above table */}
      <div style={{ display: "grid", gridTemplateColumns: "200px 1fr 1fr 1fr", gap: 5, marginBottom: 6 }}>
        <div />
        {/* Operational foundation label — spans DELIVER only */}
        <div style={{ gridColumn: "2 / 3", background: "#E6F7F6", border: "1.5px solid #0d948822", borderRadius: 6, padding: "5px 10px", textAlign: "center" }}>
          <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.1em", color: "#0d9488", textTransform: "uppercase" }}>Operational Foundation</span>
        </div>
        {/* Leadership pathway label — spans BUILD + GROW */}
        <div style={{ gridColumn: "3 / 5", background: "#F3F0FF", border: "1.5px solid #6366f133", borderRadius: 6, padding: "5px 10px", textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.1em", color: "#6366f1", textTransform: "uppercase" }}>Leadership Pathway</span>
          <span style={{ fontSize: 9, color: "#9CA3AF", fontStyle: "italic" }}>choose one track</span>
          <span style={{ fontSize: 9.5, fontWeight: 700, color: "#3663AD" }}>BUILD</span>
          <span style={{ fontSize: 9, color: "#9CA3AF" }}>or</span>
          <span style={{ fontSize: 9.5, fontWeight: 700, color: "#6366f1" }}>GROW</span>
        </div>
      </div>

      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 5, minWidth: 520 }}>
        <thead>
          <tr>
            <th style={{ width: 200, padding: "6px 8px", textAlign: "left", fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "#9CA3AF", textTransform: "uppercase" }}>COMPETENCY</th>
            {DOMAINS.map(d => (
              <th key={d.id} style={{ padding: "6px 5px" }}>
                <div style={{ background: d.color, color: "#fff", borderRadius: 8, padding: "12px 8px", textAlign: "center" }}>
                  <div style={{ fontWeight: 900, fontSize: 14, letterSpacing: "0.1em" }}>{d.label}</div>
                  <div style={{ fontWeight: 400, fontSize: 10, opacity: 0.8, marginTop: 3 }}>{d.subtitle}</div>
                  <div style={{ marginTop: 6, fontSize: 9.5, fontWeight: 600, opacity: 0.7, letterSpacing: "0.06em" }}>
                    {DOMAIN_LEVELS[d.id].map(l => l.label).join(" · ")}
                  </div>
                </div>
              </th>
            ))}
          </tr>
          {/* Divider row with vertical separator between DELIVER and BUILD/GROW */}
          <tr>
            <td />
            <td style={{ padding: "0 3px" }}>
              <div style={{ height: 3, background: "#0d948844", borderRadius: 2 }} />
            </td>
            <td colSpan={2} style={{ padding: "0 3px" }}>
              <div style={{ height: 3, background: "linear-gradient(90deg, #3663AD66, #6366f166)", borderRadius: 2 }} />
            </td>
          </tr>
        </thead>
        <tbody>
          {COMPETENCIES.map(comp => (
            <tr key={comp.id}>
              <td style={{ padding: "4px 8px 4px 4px" }}>
                <span style={{ fontWeight: 800, fontSize: 13, color: "#160E44", letterSpacing: "0.04em" }}>{comp.label}</span>
              </td>
              {DOMAINS.map(d => {
                const isSelected = selected?.compId === comp.id && selected?.domainId === d.id;
                const opacity = 0.45 + (weights[d.id] / 100) * 0.7;
                return (
                  <td key={d.id} style={{ padding: 3 }}>
                    <button
                      onClick={() => onSelect({ compId: comp.id, domainId: d.id })}
                      style={{
                        width: "100%", border: "none", cursor: "pointer", borderRadius: 8,
                        padding: "16px 6px", background: isSelected ? d.color + "33" : d.bg,
                        boxShadow: isSelected ? `0 0 0 2.5px ${d.color}` : "none",
                        opacity, transition: "all 0.2s", outline: "none",
                      }}
                      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.boxShadow = `0 0 0 1.5px ${d.color}88`; }}
                      onMouseLeave={e => { e.currentTarget.style.boxShadow = isSelected ? `0 0 0 2.5px ${d.color}` : "none"; }}
                    >
                      <Dots count={0} color={d.color} />
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── DRAWER ───────────────────────────────────────────────────────────────────
function Drawer({ cell, onClose }) {
  if (!cell) return null;
  const comp   = COMPETENCIES.find(c => c.id === cell.compId);
  const domain = DOMAINS.find(d => d.id === cell.domainId);
  if (!comp || !domain) return null;

  const levels    = LEVEL_DEFS[comp.id]?.[cell.domainId] ?? [];
  const levelMeta = DOMAIN_LEVELS[cell.domainId] ?? [];

  return (
    <div style={{ position: "fixed", right: 0, top: 0, bottom: 0, width: 420, background: "#fff", boxShadow: "-6px 0 32px rgba(0,0,0,0.14)", zIndex: 100, overflowY: "auto" }}>
      {/* Header */}
      <div style={{ padding: "22px 24px 18px", borderBottom: "1.5px solid #F3F4F6", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "#F3F4F6", border: "none", borderRadius: "50%", width: 30, height: 30, cursor: "pointer", color: "#6B7280", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        <div style={{ display: "inline-block", background: domain.color, color: "#fff", fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", padding: "3px 10px", borderRadius: 4, marginBottom: 10 }}>{domain.label}</div>
        <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 900, color: "#160E44", letterSpacing: "0.03em" }}>{comp.label}</h3>
        <p style={{ margin: 0, fontSize: 13, color: "#4B5563", lineHeight: 1.65 }}>{comp.description[cell.domainId]}</p>
      </div>

      {/* Level definitions stacked */}
      <div style={{ padding: "20px 24px" }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#9CA3AF", marginBottom: 14 }}>
          Level Definitions
          <span style={{ marginLeft: 8, fontSize: 9, fontWeight: 600, color: domain.color, background: domain.bg, padding: "2px 8px", borderRadius: 4 }}>
            {levelMeta.map(l => l.label).join(" → ")}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {levels.map((lvl, i) => {
            const meta = levelMeta[i];
            return (
              <div key={i} style={{ borderRadius: 10, border: `1.5px solid ${meta?.color ?? domain.color}28`, background: i === levels.length - 1 ? domain.bg : "#FAFAFA", padding: "14px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                  {/* progress dots */}
                  <div style={{ display: "flex", gap: 2 }}>
                    {levels.map((_, d) => (
                      <div key={d} style={{ width: 6, height: 6, borderRadius: "50%", background: d <= i ? (meta?.color ?? domain.color) : "#E5E7EB" }} />
                    ))}
                  </div>
                  <span style={{ fontWeight: 800, fontSize: 12.5, color: meta?.color ?? domain.color }}>{lvl.label}</span>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.65 }}>{lvl.def}</p>
              </div>
            );
          })}
        </div>

        {/* JDI tags */}
        <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1.5px solid #F3F4F6" }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#9CA3AF", marginBottom: 8 }}>JDI Behaviours</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {comp.jdi.map(j => (
              <span key={j} style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 5, background: domain.color + "15", color: domain.color, border: `1px solid ${domain.color}30` }}>{j}</span>
            ))}
          </div>
          <p style={{ margin: "10px 0 0", fontSize: 11.5, color: "#9CA3AF", fontStyle: "italic" }}>One JDI growth focus per quarter — not all at once.</p>
        </div>
      </div>
    </div>
  );
}

// ─── ROLE RATIOS ──────────────────────────────────────────────────────────────
function RatioControls({ weights, compWeights, onChange, onCompChange, presetIdx, onPreset }) {
  const COMP_COLORS = ["#3663AD","#0d9488","#6366f1","#EC4899","#F59E0B","#059669"];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(260px,300px) 1fr", gap: 24, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Presets */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1.5px solid #E5E7EB", padding: 22 }}>
          <h4 style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "#6B7280", marginBottom: 12 }}>Select Role</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {PRESETS.map((p, i) => (
              <button key={i} onClick={() => onPreset(i)} style={{ border: `1.5px solid ${presetIdx === i ? "#3663AD" : "#E5E7EB"}`, background: presetIdx === i ? "#EBF1FA" : "#fff", borderRadius: 8, padding: "9px 13px", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: presetIdx === i ? "#3663AD" : "#160E44" }}>{p.label}</div>
                <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 1, fontFamily: "monospace" }}>D {p.deliver}% · B {p.build}% · G {p.grow}%</div>
              </button>
            ))}
          </div>
        </div>

        {/* Domain sliders */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1.5px solid #E5E7EB", padding: 22 }}>
          <h4 style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "#6B7280", marginBottom: 14 }}>Domain Weights</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {DOMAINS.map(d => (
              <div key={d.id}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontWeight: 700, fontSize: 13, color: d.color }}>{d.label}</span>
                  <span style={{ fontWeight: 900, fontSize: 16, color: "#160E44", fontFamily: "monospace" }}>{weights[d.id]}%</span>
                </div>
                <input type="range" min={5} max={90} step={5} value={weights[d.id]} onChange={e => onChange(constrainSlider(weights, d.id, +e.target.value))} style={{ width: "100%", accentColor: d.color }} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", height: 14, borderRadius: 7, overflow: "hidden", marginTop: 14 }}>
            {DOMAINS.map(d => (
              <div key={d.id} style={{ width: `${weights[d.id]}%`, background: d.color, transition: "width 0.3s", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {weights[d.id] >= 15 && <span style={{ color: "#fff", fontSize: 9, fontWeight: 700 }}>{weights[d.id]}%</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Competency sliders */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1.5px solid #E5E7EB", padding: 22 }}>
          <h4 style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "#6B7280", marginBottom: 14 }}>Competency Weights</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {COMPETENCIES.map((c, ci) => (
              <div key={c.id}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontWeight: 700, fontSize: 12, color: "#160E44" }}>{c.label}</span>
                  <span style={{ fontWeight: 900, fontSize: 16, color: "#160E44", fontFamily: "monospace" }}>{compWeights[c.id]}%</span>
                </div>
                <input type="range" min={5} max={50} step={1} value={compWeights[c.id]} onChange={e => onCompChange(constrainSlider(compWeights, c.id, +e.target.value))} style={{ width: "100%", accentColor: COMP_COLORS[ci] }} />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", height: 14, borderRadius: 7, overflow: "hidden", marginTop: 14 }}>
            {COMPETENCIES.map((c, ci) => (
              <div key={c.id} style={{ width: `${compWeights[c.id]}%`, background: COMP_COLORS[ci], transition: "width 0.3s" }} />
            ))}
          </div>
        </div>
      </div>

      {/* Right col: summaries */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 12, padding: 22 }}>
          <h4 style={{ fontWeight: 800, fontSize: 15, color: "#160E44", margin: "0 0 4px" }}>
            {presetIdx !== null ? PRESETS[presetIdx].label : "Custom Role"}
          </h4>
          <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 18px" }}>Active domain weights</p>
          {DOMAINS.map(d => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
              <span style={{ fontWeight: 600, fontSize: 13, color: d.color, minWidth: 72 }}>{d.label}</span>
              <div style={{ flex: 1, height: 7, background: "#F3F4F6", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${weights[d.id]}%`, height: "100%", background: d.color, borderRadius: 4, transition: "width 0.3s" }} />
              </div>
              <span style={{ fontWeight: 900, fontSize: 16, color: "#160E44", fontFamily: "monospace", minWidth: 40, textAlign: "right" }}>{weights[d.id]}%</span>
            </div>
          ))}
        </div>

        <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 12, padding: 22 }}>
          <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 14px" }}>Active competency weights</p>
          {COMPETENCIES.map((c, ci) => (
            <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: COMP_COLORS[ci], flexShrink: 0 }} />
              <span style={{ fontWeight: 600, fontSize: 12, color: "#374151", flex: 1 }}>{c.label}</span>
              <div style={{ width: 80, height: 6, background: "#F3F4F6", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${(compWeights[c.id] / 50) * 100}%`, height: "100%", background: COMP_COLORS[ci], borderRadius: 3, transition: "width 0.3s" }} />
              </div>
              <span style={{ fontWeight: 800, fontSize: 15, color: "#160E44", fontFamily: "monospace", minWidth: 36, textAlign: "right" }}>{compWeights[c.id]}%</span>
            </div>
          ))}
        </div>

        <div style={{ background: "#FFFBF0", border: "1.5px solid #FCD34D", borderRadius: 10, padding: "14px 16px", fontSize: 13, color: "#78350F", lineHeight: 1.7 }}>
          <strong>Same 18 cells for everyone.</strong> Domain weights change how much DELIVER vs BUILD vs GROW matters in total. Competency weights change how much each skill matters within your role.
        </div>
      </div>
    </div>
  );
}

// ─── JDI SECTION ─────────────────────────────────────────────────────────────
function JDISection() {
  const dimOf = (box) => JDI_BOXES.find((d) => d.boxes.some((b) => b.name === box));
  return (
    <div>
      <div style={{ background: "#160E44", borderRadius: 12, padding: "22px 26px", marginBottom: 20 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", color: "#25BCBD", textTransform: "uppercase", marginBottom: 8 }}>Judgement · Drive · Influence</div>
        <div style={{ fontWeight: 800, fontSize: "clamp(16px,2.5vw,20px)", color: "#fff", lineHeight: 1.4 }}>
          The levels say <em style={{ fontStyle: "normal", color: "#25BCBD" }}>what</em> someone delivers. JDI is the <em style={{ fontStyle: "normal", color: "#25BCBD" }}>how</em>: the behaviour that makes it possible.
        </div>
        <div style={{ marginTop: 10, fontSize: 13, color: "#C4C9D4", lineHeight: 1.6 }}>
          <strong style={{ color: "#fff" }}>Judgement</strong> is checking what is needed before acting. <strong style={{ color: "#fff" }}>Drive</strong> is acting first and following through. <strong style={{ color: "#fff" }}>Influence</strong> is bringing others along, so they can do it too. Influence weighs most.
        </div>
      </div>

      <div className="jdi-grid">
        {JDI_BOXES.map((d, di) => (
          <div key={d.dim} className="jdi-head" style={{ gridColumn: di + 1, color: d.color }}>
            {d.dim}{d.dim === "Influence" ? " · weighs most" : ""}
          </div>
        ))}
        {JDI_BOXES.flatMap((d, di) => d.boxes.map((b, bi) => (
          <div key={b.name} className="jdi-card" style={{ "--rowd": bi * 3 + di, "--rowm": di * 3 + bi, borderTop: `4px solid ${d.color}` }}>
            <div className="jdi-dim" style={{ color: d.color }}>{d.dim}</div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#160E44" }}>{b.name}</div>
            <div style={{ fontSize: 11.5, color: d.color, fontWeight: 700, marginBottom: 6 }}>{b.short}</div>
            <div style={{ color: "#160E44", fontWeight: 600, marginBottom: 6 }}>{b.means}</div>
            <div style={{ marginBottom: 4 }}><strong style={{ color: "#047857" }}>At LE:</strong> {b.atLE}</div>
            <div style={{ marginBottom: 10 }}><strong style={{ color: "#6B7280" }}>Not:</strong> {b.not}</div>
            <div style={{ marginTop: "auto", background: d.soft, borderRadius: 8, padding: "8px 10px", fontSize: 12.5 }}>
              <strong style={{ color: "#160E44" }}>Ask:</strong> {b.ask.join(" ")}
            </div>
          </div>
        )))}
      </div>
      <style>{`
        .jdi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; align-items: stretch; }
        .jdi-head { grid-row: 1; font-size: 12px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; margin: 0 0 -4px 2px; }
        .jdi-card { order: var(--rowd); display: flex; flex-direction: column; background: #fff; border: 1.5px solid #E5E7EB; border-radius: 12px; padding: 14px 16px; font-size: 13px; line-height: 1.55; color: #374151; }
        .jdi-dim { display: none; font-size: 10.5px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 2px; }
        .jdi-head { order: -1; }
        @media (max-width: 860px) {
          .jdi-grid { grid-template-columns: 1fr; }
          .jdi-head { display: none; }
          .jdi-card { order: var(--rowm); }
          .jdi-dim { display: block; }
        }
      `}</style>

      <div style={{ marginTop: 24, background: "#FFFBEB", border: "1.5px solid #F5DFA0", borderRadius: 12, padding: "18px 20px" }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: "#160E44", marginBottom: 4 }}>Using this page between KRA reviews</div>
        <div style={{ fontSize: 13, color: "#6B4E00", marginBottom: 12 }}>A few minutes a week is enough. None of this is a rating; it is how you get better before the next one.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 12, fontSize: 13, color: "#374151", lineHeight: 1.55 }}>
          {[
            ["Each quarter", "Pick one box to grow. Choose the one that would move everything else in your role. Tell your lead which one."],
            ["Each week", "Spend five minutes with that card's Ask questions. Write one line: the situation, what you did, and what you would do next time."],
            ["Before a big moment", "Read the right card first: Environmental radar before a parent meeting, Recognise before you build something, Framing before a pitch."],
            ["After something goes wrong", "Read the \"Not\" line. Look for the pattern, not the blame, and pick one thing to change."],
            ["With a colleague", "Ask one person a month: \"Where did you see me do this, and where did I miss it?\" Offer to do the same for them."],
            ["In your one-to-one", "Bring your weekly lines. They become the real examples your next rating needs, and two sources count for Mastery."],
          ].map(([when, what]) => (
            <div key={when} style={{ background: "#fff", borderRadius: 10, padding: "10px 12px", border: "1px solid #F3E7C2" }}>
              <div style={{ fontWeight: 800, color: "#160E44", marginBottom: 2 }}>{when}</div>
              <div>{what}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 24, background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 12, padding: "16px 18px" }}>
        <div style={{ fontWeight: 800, fontSize: 14, color: "#160E44", marginBottom: 10 }}>The JDI behind each competency</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10 }}>
          {COMPETENCIES.map((c) => (
            <div key={c.id} style={{ fontSize: 12.5 }}>
              <div style={{ fontWeight: 800, color: "#160E44", marginBottom: 4 }}>{c.label}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {c.jdi.map((j) => { const d = dimOf(j); return (
                  <span key={j} style={{ fontSize: 11.5, fontWeight: 600, padding: "3px 9px", borderRadius: 5, background: d ? d.soft : "#F3F4F6", color: d ? d.color : "#374151" }}>{j}</span>
                ); })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 14, background: "#EEF2FF", borderRadius: 8, padding: "12px 16px", fontSize: 13, color: "#3730A3", fontWeight: 600 }}>
        One JDI growth focus per quarter, not all of them. Pick the one that moves everything else.
      </div>
    </div>
  );
}

// ─── CADENCE ─────────────────────────────────────────────────────────────────
function CadenceSection() {
  const steps = [
    {
      period: "Weekly", cadence: "Every week", color: "#3663AD", bg: "#EBF1FA",
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
      actions: [
        { label: "Time-track", detail: "Log hours against domains — are you actually spending time where your ratio says you should?" },
        { label: "Kanban board", detail: "Move tasks through To Do → In Progress → Done. Nothing sits still for more than a week." },
      ],
    },
    {
      period: "Monthly", cadence: "Every month", color: "#0d9488", bg: "#E6F7F6",
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
      actions: [
        { label: "Ship proof", detail: "Something new must exist — a doc, a template, a result, a decision. If nothing shipped, why not?" },
        { label: "One domain review", detail: "Pick one domain (Deliver / Build / Grow). Is quality improving? Are you the constraint?" },
      ],
    },
    {
      period: "Quarterly", cadence: "Every quarter", color: "#6366f1", bg: "#EEEEFF",
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
      actions: [
        { label: "Rate all 18 cells", detail: "Score each competency × domain cell at its level. Proof required — not self-assessment." },
        { label: "Choose 1 competency to grow", detail: "Pick the one competency that, if improved, would move the most other things. One. Not six." },
      ],
    },
    {
      period: "Six-Monthly", cadence: "Every 6 months", color: "#B45309", bg: "#FEF3C7",
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
      actions: [
        { label: "Role ratio review", detail: "Has the role evolved? Does the Deliver/Build/Grow split still reflect what the business needs?" },
        { label: "Team capability audit", detail: "Where are the collective gaps? Any competencies consistently at the lowest level across all roles?" },
        { label: "Progression signal", detail: "Top-level rating in 3+ competencies aligned to role is the clearest signal for advancement." },
      ],
    },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 32 }}>
        {steps.map(step => (
          <div key={step.period} style={{ borderRadius: 10, border: `2px solid ${step.color}33`, background: step.bg, padding: "16px 14px", textAlign: "center" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: step.color, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}>{step.icon}</div>
            <div style={{ fontWeight: 900, fontSize: 14, color: step.color }}>{step.period}</div>
            <div style={{ fontSize: 11, color: "#6B7280", marginTop: 3 }}>{step.cadence}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {steps.map((step, si) => (
          <div key={step.period} style={{ display: "flex", gap: 0 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 52, flexShrink: 0 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: step.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, zIndex: 1 }}>{step.icon}</div>
              {si < steps.length - 1 && <div style={{ width: 2, flexGrow: 1, background: `linear-gradient(${step.color}, ${steps[si+1].color})`, margin: "4px 0", minHeight: 20 }} />}
            </div>
            <div style={{ paddingLeft: 18, paddingBottom: si < steps.length - 1 ? 28 : 0, paddingTop: 2, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 12 }}>
                <span style={{ fontWeight: 900, fontSize: 20, color: step.color }}>{step.period}</span>
                <span style={{ fontSize: 12, color: "#9CA3AF", fontStyle: "italic" }}>{step.cadence}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {step.actions.map((action, ai) => (
                  <div key={ai} style={{ background: step.bg, border: `1.5px solid ${step.color}22`, borderRadius: 9, padding: "12px 16px", display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: step.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                      <span style={{ color: "#fff", fontWeight: 900, fontSize: 11 }}>{ai + 1}</span>
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 13.5, color: "#160E44", marginBottom: 3 }}>{action.label}</div>
                      <div style={{ fontSize: 12.5, color: "#374151", lineHeight: 1.6 }}>{action.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── SECTIONS ─────────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: "map",     label: "The Map" },
  { id: "ratios",  label: "Designations" },
  { id: "jdi",     label: "JDI" },
  { id: "cadence", label: "Cadence" },
  { id: "assess",  label: "Assessment" },
];

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive]           = useState("map");
  const [selected, setSelected]       = useState(null);
  const [weights, setWeights]         = useState({ deliver: 35, build: 25, grow: 40 });
  const [compWeights, setCompWeights] = useState({ ...DEFAULT_COMP_WEIGHTS });
  const [presetIdx, setPresetIdx]     = useState(0);
  const [copied, setCopied]           = useState(false);

  const applyPreset = (i) => {
    setPresetIdx(i);
    const p = PRESETS[i];
    setWeights({ deliver: p.deliver, build: p.build, grow: p.grow });
  };

  const summary = `LE Competency Framework\n\nDOMAINS:\n  DELIVER (Program Impact)  → Entry → Proficient → Mastery\n  BUILD   (IP + Systems)    → Entry → Proficient → Mastery\n  GROW    (Revenue + Trust) → Entry → Proficient → Mastery\n\nCOMPETENCIES (all roles):\n  Execution Focus · Leadership · IP Development\n  Business Development · Commercial Acumen · Stakeholder Management\n\nROLE RATIOS:\n  CEO                    → D 35 / B 25 / G 40\n  Business Director      → D 30 / B 20 / G 50\n  Marketing Manager      → D 20 / B 25 / G 55\n  Sales Manager          → D 20 / B 10 / G 70\n  As. Program Director   → D 55 / B 30 / G 15\n  Facilitator            → D 70 / B 20 / G 10\n  Student Growth Manager → D 60 / B 15 / G 25\n  Admin Manager          → D 45 / B 45 / G 10\n  Video Manager          → D 30 / B 60 / G 10\n\nCADENCE:\n  Weekly    → Time-track + Kanban\n  Monthly   → Ship proof + Domain review\n  Quarterly → Rate 18 cells + Choose 1 competency to grow\n  6-Monthly → Role ratio review + Team audit + Progression signal\n\nProof > Potential. Same framework. Different weights.`;

  const copy = () => {
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', system-ui, sans-serif", background: "#F9FAFB", minHeight: "100vh" }}>

      {/* Nav */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(255,255,255,0.97)", backdropFilter: "blur(8px)", borderBottom: "1.5px solid #E5E7EB" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", height: 54 }}>
          <div style={{ marginRight: "auto", fontWeight: 900, fontSize: 14, color: "#160E44", whiteSpace: "nowrap" }}>
            <span style={{ color: "#3663AD" }}>let's</span> <span style={{ letterSpacing: "0.06em" }}>ENTERPRISE</span>
            <span style={{ color: "#25BCBD", margin: "0 6px" }}>///</span>
            <span style={{ fontWeight: 500, fontSize: 12, color: "#6B7280" }}>Competency Framework</span>
          </div>
          <div style={{ display: "flex", overflowX: "auto" }}>
            {SECTIONS.map(s => (
              <button key={s.id} onClick={() => setActive(s.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: "0 14px", height: 54, fontWeight: active === s.id ? 700 : 500, fontSize: 12.5, color: active === s.id ? "#3663AD" : "#6B7280", borderBottom: `2.5px solid ${active === s.id ? "#3663AD" : "transparent"}`, whiteSpace: "nowrap", transition: "all 0.2s" }}>{s.label}</button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: "#160E44", padding: "44px 24px 36px" }}>
        <div style={{ maxWidth: 820, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", color: "#25BCBD", textTransform: "uppercase", marginBottom: 12 }}>Internal Team Framework</div>
          <h1 style={{ margin: "0 0 14px", fontSize: "clamp(24px, 4.5vw, 40px)", fontWeight: 900, color: "#fff", lineHeight: 1.15 }}>
            One framework for everyone.<br />Different roles carry different weights.
          </h1>
          <p style={{ fontSize: 14, color: "#9CA3AF", maxWidth: 580, margin: "0 auto 24px", lineHeight: 1.75 }}>
            3 domains. 6 competencies. 18 cells. <strong style={{ color: "#25BCBD" }}>DELIVER</strong> is the shared operational foundation. <strong style={{ color: "#fff" }}>BUILD</strong> and <strong style={{ color: "#fff" }}>GROW</strong> are parallel leadership tracks — your role determines which one you lean into.
          </p>
          {/* Pathway diagram */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 0, flexWrap: "wrap" }}>
            {/* DELIVER pill */}
            <div style={{ background: "#0d948822", border: "1.5px solid #0d948855", borderRadius: 8, padding: "10px 18px", textAlign: "center" }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "#25BCBD", textTransform: "uppercase", marginBottom: 3 }}>Operational Foundation</div>
              <div style={{ fontWeight: 900, fontSize: 14, color: "#fff" }}>DELIVER</div>
              <div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 2 }}>Program Impact</div>
            </div>
            {/* Arrow fork */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "0 4px" }}>
              <div style={{ width: 28, height: 1.5, background: "#3663AD", marginBottom: 10, marginTop: 10 }} />
              <div style={{ width: 28, height: 1.5, background: "#6366f1", marginTop: 10 }} />
            </div>
            {/* BUILD + GROW stacked */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ background: "#3663AD22", border: "1.5px solid #3663AD55", borderRadius: 8, padding: "8px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", color: "#93A8D4", textTransform: "uppercase", marginBottom: 2 }}>Leadership Track A</div>
                <div style={{ fontWeight: 900, fontSize: 13, color: "#fff" }}>BUILD <span style={{ fontWeight: 400, fontSize: 10, color: "#9CA3AF" }}>IP + Systems</span></div>
              </div>
              <div style={{ background: "#6366f122", border: "1.5px solid #6366f155", borderRadius: 8, padding: "8px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.1em", color: "#A78BFA", textTransform: "uppercase", marginBottom: 2 }}>Leadership Track B</div>
                <div style={{ fontWeight: 900, fontSize: 13, color: "#fff" }}>GROW <span style={{ fontWeight: 400, fontSize: 10, color: "#9CA3AF" }}>Revenue + Trust</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px 60px" }}>

        {active === "map" && (
          <div>
            <div style={{ marginBottom: 20 }}>
              <h2 style={{ fontWeight: 900, fontSize: 22, color: "#160E44", margin: "0 0 6px" }}>The Map</h2>
              <p style={{ fontSize: 13.5, color: "#6B7280", margin: 0 }}>Click any cell to see level definitions and JDI tags for that competency in that domain.</p>
            </div>
            <div style={{ background: "#fff", borderRadius: 14, border: "1.5px solid #E5E7EB", padding: "18px 14px", marginBottom: 20 }}>
              <Grid weights={weights} onSelect={setSelected} selected={selected} />
            </div>
            {/* Legend */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ background: "#F0F4FF", border: "1.5px solid #C7D4F5", borderRadius: 10, padding: "13px 16px", fontSize: 13, color: "#3663AD" }}>
                Click any cell to see how that competency looks in that domain. All 3 domains always apply to every competency.
              </div>

              {/* DELIVER — full width, operational foundation */}
              {(() => {
                const d = DOMAINS.find(x => x.id === "deliver");
                return (
                  <div style={{ background: "#fff", border: `1.5px solid ${d.color}44`, borderRadius: 12, padding: "16px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                      <div style={{ fontWeight: 800, fontSize: 13, color: d.color, letterSpacing: "0.06em" }}>{d.label}</div>
                      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: d.color, background: d.bg, padding: "2px 8px", borderRadius: 4, textTransform: "uppercase" }}>Operational Foundation — all roles</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                      {DOMAIN_LEVELS[d.id].map((lm, i) => (
                        <div key={lm.label} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                          <div style={{ display: "flex", gap: 2, marginTop: 4, flexShrink: 0 }}>
                            {DOMAIN_LEVELS[d.id].map((_, di) => (
                              <div key={di} style={{ width: 6, height: 6, borderRadius: "50%", background: di <= i ? lm.color : "#E5E7EB" }} />
                            ))}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 12, color: lm.color }}>{lm.label}</div>
                            <div style={{ fontSize: 11.5, color: "#374151", lineHeight: 1.5, marginTop: 1 }}>{lm.summary}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <BelowEntryNote d={d} />
                  </div>
                );
              })()}

              {/* BUILD + GROW — side by side, parallel tracks */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {["build", "grow"].map(id => {
                  const d = DOMAINS.find(x => x.id === id);
                  return (
                    <div key={id} style={{ background: "#fff", border: `1.5px solid ${d.color}44`, borderRadius: 12, padding: "16px 18px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                        <div style={{ fontWeight: 800, fontSize: 13, color: d.color, letterSpacing: "0.06em" }}>{d.label}</div>
                        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: d.color, background: d.bg, padding: "2px 8px", borderRadius: 4, textTransform: "uppercase" }}>Leadership Track</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {DOMAIN_LEVELS[d.id].map((lm, i) => (
                          <div key={lm.label} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                            <div style={{ display: "flex", gap: 2, marginTop: 4, flexShrink: 0 }}>
                              {DOMAIN_LEVELS[d.id].map((_, di) => (
                                <div key={di} style={{ width: 6, height: 6, borderRadius: "50%", background: di <= i ? lm.color : "#E5E7EB" }} />
                              ))}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: 12, color: lm.color }}>{lm.label}</div>
                              <div style={{ fontSize: 11.5, color: "#374151", lineHeight: 1.5, marginTop: 1 }}>{lm.summary}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <BelowEntryNote d={d} />
                    </div>
                  );
                })}
              </div>

              <div style={{ background: "#F3F0FF", border: "1.5px solid #6366f133", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#4338CA" }}>
                <strong>BUILD and GROW are parallel tracks</strong> — a person leans into one based on their role. A Facilitator is deep in Deliver + Build. A Sales Manager is deep in Deliver + Grow. The 18-cell map applies to everyone; the Designations tab shows the level each title needs.
              </div>

              <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 10, padding: "14px 16px", fontSize: 13, color: "#374151", lineHeight: 1.6 }}>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: "#160E44", marginBottom: 6 }}>Promotion and rating</div>
                <div><strong>Inside a band</strong> you grow Entry → Proficient → Mastery. That changes pay, not title.</div>
                <div><strong>Promotion</strong> moves you to the next band and changes your title. It needs evidence from two sources, the minimum time in band (12 months in bands 1–3, 18 in bands 4–6) and an open seat.</div>
                <div><strong>Every rating</strong> needs a real example of the work. Mastery needs at least two, from two different sources.</div>
                <div><strong>Handover counts:</strong> "others run it without them" only counts once someone was walked through it and ran it while the creator watched or reviewed.</div>
              </div>
            </div>
          </div>
        )}

        {active === "ratios" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontWeight: 900, fontSize: 22, color: "#160E44", margin: "0 0 6px" }}>Designations</h2>
              <p style={{ fontSize: 13.5, color: "#6B7280", margin: 0 }}>Every title at LE and the competency level it needs. Pick a work stream, then a band.</p>
            </div>
            <DesignationsSection domains={DOMAINS} competencies={COMPETENCIES} levelDefs={LEVEL_DEFS} />
          </div>
        )}

        {active === "jdi" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontWeight: 900, fontSize: 22, color: "#160E44", margin: "0 0 6px" }}>JDI</h2>
              <p style={{ fontSize: 13.5, color: "#6B7280", margin: 0 }}>The behavioural spine underlying each competency. JDI words describe how high performance actually looks.</p>
            </div>
            <JDISection />
          </div>
        )}

        {active === "cadence" && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontWeight: 900, fontSize: 22, color: "#160E44", margin: "0 0 6px" }}>How LE Runs It</h2>
              <p style={{ fontSize: 13.5, color: "#6B7280", margin: 0 }}>The operating rhythm. When things get checked, reviewed, and acted on.</p>
            </div>
            <CadenceSection />
            <div style={{ marginTop: 40, background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 14, padding: 24 }}>
              <h3 style={{ fontWeight: 800, fontSize: 15, color: "#160E44", margin: "0 0 14px" }}>Copy Framework Summary</h3>
              <pre style={{ fontFamily: "monospace", fontSize: 12, background: "#F3F4F6", borderRadius: 8, padding: 16, color: "#374151", whiteSpace: "pre-wrap", lineHeight: 1.9, margin: "0 0 14px", overflowX: "auto" }}>{summary}</pre>
              <button onClick={copy} style={{ background: copied ? "#059669" : "#160E44", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "background 0.2s", letterSpacing: "0.04em" }}>
                {copied ? "Copied ✓" : "Copy Summary →"}
              </button>
            </div>
          </div>
        )}
        {active === "assess" && (
          <AssessSection competencies={COMPETENCIES} levelDefs={LEVEL_DEFS} />
        )}
      </div>

      {/* Drawer */}
      {selected && (
        <>
          <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.22)", zIndex: 99 }} />
          <Drawer cell={selected} onClose={() => setSelected(null)} />
        </>
      )}
    </div>
  );
}
