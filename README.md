# LE Competency Framework

An interactive web app for Let's Enterprise's internal competency framework. Built as a single-page React app using Vite.

---

## What This Is

A visual, interactive tool for understanding, navigating, and applying LE's competency framework across all roles. It replaces static spreadsheets with a clickable map, role-based weighting sliders, JDI behaviour tags, and a cadence guide.

---

## Framework Structure

### 3 Domains

| Domain | Track | Levels |
|--------|-------|--------|
| **DELIVER** | Operational Foundation — all roles | Basic Reliability → Solid Operator → Owner → Standard Setter |
| **BUILD** | Leadership Track A (IP + Systems) | Contributor → Systems Builder → Org Architect |
| **GROW** | Leadership Track B (Revenue + Trust) | Networker → Pipeline Owner → Business Driver |

**Key structural decision:** DELIVER is the shared operational foundation. BUILD and GROW are *parallel* leadership tracks — a person leans into one based on their role. A Facilitator is deep in Deliver + Build. A Sales Manager is deep in Deliver + Grow. They are not sequential.

### 6 Competencies (apply to all roles)

1. Execution Focus
2. Leadership
3. IP Development
4. Business Development
5. Commercial Acumen
6. Stakeholder Management

All 6 competencies apply to every role across all 3 domains = **18 cells per person**.

### Dot Density

Each cell in the grid shows 1–3 dots indicating the natural intensity of that competency in that domain. All 3 domains always apply — intensity varies by where a competency naturally lives.

---

## Role Ratios

9 role presets with Build / Deliver / Grow weightings:

| Role | Deliver | Build | Grow |
|------|---------|-------|------|
| CEO | 35% | 25% | 40% |
| Business Director | 30% | 20% | 50% |
| Marketing Manager | 20% | 25% | 55% |
| Sales Manager | 20% | 10% | 70% |
| As. Program Director | 55% | 30% | 15% |
| Facilitator | 70% | 20% | 10% |
| Student Growth Manager | 60% | 15% | 25% |
| Admin Manager | 45% | 45% | 10% |
| Video Manager | 30% | 60% | 10% |

Custom sliders are available for both domain weights and individual competency weights. All sliders constrain to 100%.

---

## App Tabs

### 1. The Map
- 6×3 clickable grid (competencies × domains)
- Column opacity reflects active role weights
- Click any cell → drawer opens with:
  - Domain-specific description
  - All level definitions stacked (not tabbed)
  - JDI behaviour tags
- Legend below shows DELIVER (full width, 4 levels) and BUILD + GROW (side by side, 3 levels each) to reinforce the parallel track structure

### 2. Role Ratios
- Role preset selector (9 roles)
- Domain weight sliders (Deliver / Build / Grow)
- Competency weight sliders (all 6)
- Live bar charts showing active weights

### 3. JDI
- Table mapping each competency to its JDI words and behaviour tags
- Dark LE header with "one focus per quarter" rule
- Full-contrast text (not grey)

### 4. Cadence
- Visual timeline with 4 rhythms:
  - **Weekly** → Time-track + Kanban board
  - **Monthly** → Ship proof + One domain review
  - **Quarterly** → Rate all 18 cells + Choose 1 competency to grow
  - **Six-Monthly** → Role ratio review + Team capability audit + Progression signal
- Summary card with copyable framework text

---

## Key Design Decisions

- **DELIVER first** in column order — signals it is the base, not just one of three equal domains
- **BUILD and GROW side by side** in the grid and legend — visually parallel, not sequential
- **No ALL badge** on competencies — removed to reduce visual noise
- **Competency labels in ALL CAPS** and larger font
- **Levels stacked in drawer**, not tabbed — easier to read all at once
- **JDI text in dark colour** — was grey, changed for readability
- **Cadence is visual** — icon cards + timeline with numbered action cards, not a plain list

---

## Tech Stack

- React (Vite)
- Single-file component (`src/App.jsx`) — no external UI libraries
- Inline styles only — no CSS files needed
- No dependencies beyond React

---

## Running Locally

```bash
npm create vite@latest le-competency-framework -- --template react
cd le-competency-framework
npm install
# Replace src/App.jsx with the component file
npm run dev
```

## Deploying to Vercel

1. Push repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import `adityajh/le-competency-framework`
4. Framework preset: **Vite**
5. Deploy

---

## Repo

[github.com/adityajh/le-competency-framework](https://github.com/adityajh/le-competency-framework)
