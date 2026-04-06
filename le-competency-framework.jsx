import { useState } from "react";

// ─── DOMAINS ──────────────────────────────────────────────────────────────────
const DOMAINS = [
  { id: "deliver", label: "DELIVER", subtitle: "Program Impact",  color: "#0d9488", bg: "#E6F7F6" },
  { id: "build",   label: "BUILD",   subtitle: "IP + Systems",    color: "#3663AD", bg: "#EBF1FA" },
  { id: "grow",    label: "GROW",    subtitle: "Revenue + Trust", color: "#6366f1", bg: "#EEEEFF" },
];

// ─── LEVEL META ───────────────────────────────────────────────────────────────
// DELIVER: 4 operational levels
// BUILD:   3 leadership levels (IP/Systems pathway)
// GROW:    3 leadership levels (Revenue/Trust pathway)
const DOMAIN_LEVELS = {
  deliver: [
    { label: "Basic Reliability", color: "#64748B", summary: "Does the job when prompted. Outputs exist but aren't consistent or self-sustaining." },
    { label: "Solid Operator",    color: "#0d9488", summary: "Reliable and independent in their lane. Repeatable outcomes with minimal supervision." },
    { label: "Owner",             color: "#047857", summary: "End-to-end accountability. Builds systems so results don't depend on memory or mood." },
    { label: "Standard Setter",   color: "#065F46", summary: "Raises the bar for the whole org. Others adopt their methods. Quality scales without them." },
  ],
  build: [
    { label: "Contributor",     color: "#93A8D4", summary: "Produces functional outputs within their area. Work is usable but not yet scalable or adopted by others." },
    { label: "Systems Builder", color: "#3663AD", summary: "Designs repeatable infrastructure. Others can run what they build. Reduces dependency on the creator." },
    { label: "Org Architect",   color: "#1E3A72", summary: "Creates compounding IP. Their systems shape how the org thinks, builds, and improves over time." },
  ],
  grow: [
    { label: "Networker",       color: "#A78BFA", summary: "Active in the market. Building relationships and pipeline, but conversion and qualification are developing." },
    { label: "Pipeline Owner",  color: "#6366f1", summary: "Owns their funnel end-to-end. Consistent outreach, strong qualification, reliable revenue contribution." },
    { label: "Business Driver", color: "#3730A3", summary: "Shapes growth strategy. Builds channels, partnerships, and trust systems that compound over time." },
  ],
};

// ─── LEVEL DEFINITIONS (per competency × domain) ─────────────────────────────
const LEVEL_DEFS = {
  execution: {
    deliver: [
      { label: "Basic Reliability", def: "Inconsistent delivery; slips through; escalations needed to close gaps." },
      { label: "Solid Operator",    def: "Reliable delivery; resolves routine issues quietly and on time." },
      { label: "Owner",             def: "Anticipates risks; improves consistency of student experience." },
      { label: "Standard Setter",   def: "Scales boringly excellent delivery; routines protect quality across every cohort." },
    ],
    build: [
      { label: "Contributor",     def: "Ships tasks when directed; playbooks and SOPs exist but need prompting and maintenance by others." },
      { label: "Systems Builder", def: "Builds execution infrastructure that others can run — checklists, dashboards, SOPs — without being dependent on the creator." },
      { label: "Org Architect",   def: "Sets the org execution standard. Cadences, tools, and rituals are adopted across teams and persist without them." },
    ],
    grow: [
      { label: "Networker",       def: "Follows up inconsistently; pipeline moves with push rather than pull. Closure discipline is developing." },
      { label: "Pipeline Owner",  def: "Consistent cadence; clean notes and next steps; reliable handoffs across the funnel." },
      { label: "Business Driver", def: "Builds a growth operating system — SLAs, playbooks, dashboards — that compounds outcomes without constant oversight." },
    ],
  },
  leadership: {
    deliver: [
      { label: "Basic Reliability", def: "Reactive people management; inconsistent expectations; relies on escalation." },
      { label: "Solid Operator",    def: "Creates stability; sets clear standards; runs an accountability routine." },
      { label: "Owner",             def: "Drives outcomes through coaching and systems; protects productive struggle." },
      { label: "Standard Setter",   def: "Institutionalises delivery excellence — role clarity, escalation norms, and coaching rhythm become the norm." },
    ],
    build: [
      { label: "Contributor",     def: "Coordinates within their workstream; avoids hard calls; accountability is inconsistent." },
      { label: "Systems Builder", def: "Leads a workstream end-to-end; clarifies ownership; coaches through blockers; raises IP quality." },
      { label: "Org Architect",   def: "Builds leaders and culture. Standards and decision-making frameworks persist without them in the room." },
    ],
    grow: [
      { label: "Networker",       def: "Represents LE in the market but inconsistently — initiative and follow-through are developing." },
      { label: "Pipeline Owner",  def: "Leads external conversations with confidence; aligns on right-fit partners and enrolments." },
      { label: "Business Driver", def: "Builds a growth leadership bench; sets conversion standards and trust rituals that scale across the org." },
    ],
  },
  ip: {
    deliver: [
      { label: "Basic Reliability", def: "Repeats sessions without capturing learning. IP doesn't improve between cycles." },
      { label: "Solid Operator",    def: "Captures learnings; makes small, visible improvements each cohort." },
      { label: "Owner",             def: "Tools and rubrics raise outcomes and consistency across all facilitators." },
      { label: "Standard Setter",   def: "System-level redesign so delivery quality scales across cohorts without added effort." },
    ],
    build: [
      { label: "Contributor",     def: "Creates usable assets — templates, guides, frameworks — that others can run a basic version of." },
      { label: "Systems Builder", def: "Builds playbooks and rubrics that improve outcomes. Runs a clear v1→v2 iteration loop." },
      { label: "Org Architect",   def: "Creates a scalable IP system — modules, assessments, training packs — adopted across the whole team." },
    ],
    grow: [
      { label: "Networker",       def: "Uses ad-hoc collateral in conversations; messaging is inconsistent across touchpoints." },
      { label: "Pipeline Owner",  def: "Conversion IP (scripts, objection handling, proof packs) supports consistent, high-quality conversations." },
      { label: "Business Driver", def: "Builds a trust engine — case library, positioning kits, proof frameworks — that compounds growth org-wide." },
    ],
  },
  bd: {
    deliver: [
      { label: "Basic Reliability", def: "Expectation gaps with partners; overpromise and under-communicate." },
      { label: "Solid Operator",    def: "Smooth partner handoffs; clear scope and comms cadence." },
      { label: "Owner",             def: "Delivery builds partner trust; repeat engagements grow naturally." },
      { label: "Standard Setter",   def: "Turns delivery excellence into a renewals, referrals, and expansion flywheel." },
    ],
    build: [
      { label: "Contributor",     def: "Identifies BD system gaps; builds basic pipeline infrastructure and tracking." },
      { label: "Systems Builder", def: "Designs repeatable outreach playbooks and qualification frameworks others can run." },
      { label: "Org Architect",   def: "Builds a BD system that operates without them — partnerships become reliable, scalable channels." },
    ],
    grow: [
      { label: "Networker",       def: "Random outreach; weak qualification; conversion is low and pipeline is unpredictable." },
      { label: "Pipeline Owner",  def: "Strong discovery and qualification; prioritises right-fit; conversion quality improves consistently." },
      { label: "Business Driver", def: "Predictable channel growth while protecting LE standards — filters for fit, doesn't chase volume." },
    ],
  },
  commercial: {
    deliver: [
      { label: "Basic Reliability", def: "Overcommitment causes firefighting, quality dips, and unplanned cost." },
      { label: "Solid Operator",    def: "Efficient planning; stable quality; avoids waste." },
      { label: "Owner",             def: "Improves throughput without diluting quality; uses metrics for capacity and quality decisions." },
      { label: "Standard Setter",   def: "Delivery economics model enables scale decisions — capacity planning, unit cost, quality tradeoffs." },
    ],
    build: [
      { label: "Contributor",     def: "Builds functional outputs; doesn't yet factor cost, ROI, or effort vs value into decisions." },
      { label: "Systems Builder", def: "Chooses what to build based on leverage — reduces cost-to-serve and rework through smart design." },
      { label: "Org Architect",   def: "Creates compounding leverage with ROI proof — automation, reuse, and process redesign that scales." },
    ],
    grow: [
      { label: "Networker",       def: "Unclear on pricing and economics; discounting is unmanaged; offer-funnel tradeoffs aren't understood." },
      { label: "Pipeline Owner",  def: "Runs CAC and conversion experiments with learning memos; improves quality of leads entering the funnel." },
      { label: "Business Driver", def: "Owns the commercial playbook — pricing logic, channel ROI, forecasting, disciplined tradeoffs at scale." },
    ],
  },
  stakeholder: {
    deliver: [
      { label: "Basic Reliability", def: "Reactive with students, parents, and partners; trust dips during issues." },
      { label: "Solid Operator",    def: "Handles routine conversations calmly; timely updates and clear boundaries." },
      { label: "Owner",             def: "Resolves escalations well; transparency and standards maintain trust through difficulty." },
      { label: "Standard Setter",   def: "Institutionalises trust — parent comms, coaching loops, and mentor alignment become reliable systems." },
    ],
    build: [
      { label: "Contributor",     def: "Communicates updates reactively; misalignment recurs because expectations aren't set early." },
      { label: "Systems Builder", def: "Anticipates concerns; aligns internal stakeholders early; reduces cross-team friction through clear comms." },
      { label: "Org Architect",   def: "Builds stakeholder systems — comms cadences, escalation paths, feedback loops — that protect trust at scale." },
    ],
    grow: [
      { label: "Networker",       def: "Missed follow-ups; inconsistent handling of leads and partners; trust is fragile." },
      { label: "Pipeline Owner",  def: "High-trust relationships drive referrals and repeat engagement; responsiveness is consistently strong." },
      { label: "Business Driver", def: "Reputation flywheel — stakeholder experience becomes a growth channel; trust scales through systems, not just effort." },
    ],
  },
};

// ─── COMPETENCIES ─────────────────────────────────────────────────────────────
const COMPETENCIES = [
  {
    id: "execution", label: "EXECUTION FOCUS",
    intensity: { deliver: 3, build: 3, grow: 3 },
    description: { deliver: "Runs tight sessions, resolves blockers fast, maintains consistency under pressure.", build: "Ships playbooks, templates, SOPs on schedule. Doesn't wait for perfect conditions.", grow: "Moves BD pipeline forward — follows up, closes loops, tracks momentum." },
    jdi: ["Initiative", "Analytical Rigour", "Recognise", "Self-assurance"],
  },
  {
    id: "leadership", label: "LEADERSHIP",
    intensity: { deliver: 3, build: 2, grow: 2 },
    description: { deliver: "Holds the room, navigates difficult student dynamics, sets the standard.", build: "Defines systems that others can run. Raises IP quality through critique and iteration.", grow: "Leads partner conversations, represents LE with authority and credibility." },
    jdi: ["Influence", "Self-assurance", "Self-awareness"],
  },
  {
    id: "ip", label: "IP DEVELOPMENT",
    intensity: { deliver: 2, build: 3, grow: 1 },
    description: { deliver: "Applies IP to real programs; captures learnings to improve it.", build: "Creates frameworks, rubrics, and tools that encode LE's methodology. The core.", grow: "Uses IP as a trust asset in external conversations and proposals." },
    jdi: ["Framing", "Judgement", "Analytical Rigour"],
  },
  {
    id: "bd", label: "BUSINESS DEVELOPMENT",
    intensity: { deliver: 1, build: 1, grow: 3 },
    description: { deliver: "Connects student work to BD outcomes — projects as proof for partners.", build: "Identifies what systems are needed to scale BD. Builds pipeline infrastructure.", grow: "Generates qualified leads, nurtures relationships, closes partnerships and enrolments." },
    jdi: ["Influence", "Environmental Radar", "Judgement", "Framing"],
  },
  {
    id: "commercial", label: "COMMERCIAL ACUMEN",
    intensity: { deliver: 1, build: 2, grow: 3 },
    description: { deliver: "Makes program decisions with commercial implications in mind.", build: "Builds tools that encode commercial logic — pricing, unit economics, cost models.", grow: "Negotiates, prices, and structures deals. Understands what drives margin." },
    jdi: ["Judgement", "Aspiration", "Analytical Rigour"],
  },
  {
    id: "stakeholder", label: "STAKEHOLDER MANAGEMENT",
    intensity: { deliver: 3, build: 2, grow: 3 },
    description: { deliver: "Manages student, parent and partner expectations through the program lifecycle.", build: "Communicates IP decisions to internal team; gets buy-in for changes.", grow: "Builds and maintains trust with external stakeholders — partners, alumni, prospects." },
    jdi: ["Environmental Radar", "Range of Influence", "Self-awareness"],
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
const JDI_DATA = [
  { comp: "Execution Focus",        words: "Spot problems fast, fix root causes, take ownership, high accuracy, resilient follow-through.", tags: ["Recognise: Spot & Resolve", "Initiative: Ownership & Challenge", "Analytical Rigour: Accuracy", "Self-assurance: Resilience"] },
  { comp: "Leadership",             words: "Influence without ego, sets standards, builds accountability, self-aware coaching, calm confidence under pressure.", tags: ["Influence", "Range of Influence: Breadth of styles", "Self-awareness: Insight & Responsiveness", "Self-assurance: Confidence & Resilience"] },
  { comp: "IP Development",         words: "Turns experience into reusable assets, thinks in systems, frames clearly, uses evidence, improves versions over time.", tags: ["Framing: Articulation & Envision", "Judgement", "Analytical Rigour", "Initiative: Ownership"] },
  { comp: "Business Development",   words: "Reads people and context, qualifies fit, influences with clarity, frames value fast, moves stakeholders to action.", tags: ["Influence", "Environmental Radar: People & Cultural", "Judgement", "Framing"] },
  { comp: "Commercial Acumen",      words: "Makes tradeoffs with numbers + judgement, understands unit economics, optimizes ROI, aligns ambition with purpose.", tags: ["Judgement", "Analytical Rigour", "Aspiration: Achievement focus & Purpose"] },
  { comp: "Stakeholder Management", words: "Builds trust, reads emotions and room dynamics, adapts style without losing firmness, handles expectations early.", tags: ["Environmental Radar: People & Cultural", "Range of Influence: Breadth of styles", "Self-awareness", "Influence"] },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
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
                      <Dots count={comp.intensity[d.id]} color={d.color} />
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
  return (
    <div>
      <div style={{ background: "#160E44", borderRadius: 12, padding: "22px 26px", marginBottom: 24 }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", color: "#25BCBD", textTransform: "uppercase", marginBottom: 8 }}>Behavioural Spine</div>
        <div style={{ fontWeight: 800, fontSize: "clamp(16px,2.5vw,20px)", color: "#fff", lineHeight: 1.4 }}>
          JDI words describe the <em style={{ fontStyle: "normal", color: "#25BCBD" }}>how</em> behind each competency — not the outcomes, but the behaviours that produce them.
        </div>
        <div style={{ marginTop: 8, fontSize: 13, color: "#C4C9D4" }}>
          Pick one JDI growth focus per quarter. Not all of them at once.
        </div>
      </div>
      <div style={{ background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#F8F9FB", borderBottom: "1.5px solid #E5E7EB" }}>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#374151", width: 190 }}>Competency</th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#374151", width: "36%" }}>JDI Words</th>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "#374151" }}>Behaviour Tags</th>
            </tr>
          </thead>
          <tbody>
            {JDI_DATA.map((row, i) => (
              <tr key={row.comp} style={{ borderBottom: i < JDI_DATA.length - 1 ? "1px solid #E5E7EB" : "none", background: i % 2 === 0 ? "#fff" : "#F8F9FB" }}>
                <td style={{ padding: "13px 16px", fontWeight: 700, fontSize: 13, color: "#160E44", verticalAlign: "top" }}>{row.comp}</td>
                <td style={{ padding: "13px 16px", fontSize: 13, color: "#1F2937", lineHeight: 1.65, verticalAlign: "top" }}>{row.words}</td>
                <td style={{ padding: "13px 16px", verticalAlign: "top" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {row.tags.map(t => (
                      <span key={t} style={{ fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 4, background: "#EBF1FA", color: "#3663AD", border: "1px solid #C7D4F5" }}>{t}</span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 14, background: "#EEF2FF", borderRadius: 8, padding: "12px 16px", fontSize: 13, color: "#3730A3", fontWeight: 600 }}>
        Rule: One JDI growth focus per quarter. Not all of them. Pick the one that moves everything else.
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
  { id: "ratios",  label: "Role Ratios" },
  { id: "jdi",     label: "JDI" },
  { id: "cadence", label: "Cadence" },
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

  const summary = `LE Competency Framework\n\nDOMAINS:\n  DELIVER (Program Impact)  → Basic Reliability → Solid Operator → Owner → Standard Setter\n  BUILD   (IP + Systems)    → Contributor → Systems Builder → Org Architect\n  GROW    (Revenue + Trust) → Networker → Pipeline Owner → Business Driver\n\nCOMPETENCIES (all roles):\n  Execution Focus · Leadership · IP Development\n  Business Development · Commercial Acumen · Stakeholder Management\n\nROLE RATIOS:\n  CEO                    → D 35 / B 25 / G 40\n  Business Director      → D 30 / B 20 / G 50\n  Marketing Manager      → D 20 / B 25 / G 55\n  Sales Manager          → D 20 / B 10 / G 70\n  As. Program Director   → D 55 / B 30 / G 15\n  Facilitator            → D 70 / B 20 / G 10\n  Student Growth Manager → D 60 / B 15 / G 25\n  Admin Manager          → D 45 / B 45 / G 10\n  Video Manager          → D 30 / B 60 / G 10\n\nCADENCE:\n  Weekly    → Time-track + Kanban\n  Monthly   → Ship proof + Domain review\n  Quarterly → Rate 18 cells + Choose 1 competency to grow\n  6-Monthly → Role ratio review + Team audit + Progression signal\n\nProof > Potential. Same framework. Different weights.`;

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
                <strong>Dot density</strong> = natural intensity of that competency in that domain. All 3 domains always apply — intensity varies by where it naturally lives.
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
                    </div>
                  );
                })}
              </div>

              <div style={{ background: "#F3F0FF", border: "1.5px solid #6366f133", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#4338CA" }}>
                <strong>BUILD and GROW are parallel tracks</strong> — a person leans into one based on their role. A Facilitator is deep in Deliver + Build. A Sales Manager is deep in Deliver + Grow. The 18-cell map applies to everyone; the role weights tell you which cells matter most.
              </div>
            </div>
          </div>
        )}

        {active === "ratios" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontWeight: 900, fontSize: 22, color: "#160E44", margin: "0 0 6px" }}>Role Ratios</h2>
              <p style={{ fontSize: 13.5, color: "#6B7280", margin: 0 }}>Set domain weights and competency emphasis for each role. The 18-cell framework is the same for everyone.</p>
            </div>
            <RatioControls weights={weights} compWeights={compWeights} onChange={setWeights} onCompChange={setCompWeights} presetIdx={presetIdx} onPreset={applyPreset} />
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
