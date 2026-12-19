// Assessment API: one endpoint, action-based. Stores only encrypted data
// (encrypted in the browser) plus who saved what and when.
import { neon } from "@neondatabase/serverless";
import crypto from "node:crypto";

const sql = neon(process.env.DATABASE_URL);
const SECRET = process.env.SESSION_SECRET;
const SESSION_HOURS = 12;
const KINDS_PERSON = ["self", "reflect", "journal"];
const KINDS_ADMIN = ["lead", "agreed", "adminnote"];

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const sign = (payload) => {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return `${body}.${mac}`;
};
function verify(token) {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const want = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (want.length !== mac.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(mac))) return null;
  const p = JSON.parse(Buffer.from(body, "base64url").toString());
  return p.exp > Date.now() ? p : null;
}
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const fail = (code, msg) => { throw new HttpError(code, msg); };

async function openRound() {
  const r = await sql`SELECT * FROM rounds WHERE status = 'open' ORDER BY id DESC LIMIT 1`;
  return r[0] || null;
}

async function login({ token }) {
  if (!token || typeof token !== "string") fail(400, "Missing token");
  const h = sha(token);
  const a = await sql`SELECT id, label, enc_salt FROM admins WHERE auth_hash = ${h}`;
  if (a[0]) {
    return { session: sign({ k: "admin", id: a[0].id, exp: Date.now() + SESSION_HOURS * 3600e3 }), who: { kind: "admin", id: a[0].id, label: a[0].label }, enc_salt: a[0].enc_salt };
  }
  const p = await sql`SELECT id, enc_salt, dek_person FROM people WHERE auth_hash = ${h} AND active`;
  if (p[0]) {
    return { session: sign({ k: "person", id: p[0].id, exp: Date.now() + SESSION_HOURS * 3600e3 }), who: { kind: "person", id: p[0].id }, enc_salt: p[0].enc_salt, dek_person: p[0].dek_person };
  }
  fail(401, "That passphrase didn't work.");
}

async function state(s) {
  const rounds = await sql`SELECT id, label, status, mode, opened_at, closed_at FROM rounds ORDER BY id`;
  const admins = await sql`SELECT id, label FROM admins ORDER BY id`;
  if (s.k === "admin") {
    const people = await sql`SELECT p.id, p.meta, p.active, (p.auth_hash IS NOT NULL) AS has_pass, w.wrapped
      FROM people p LEFT JOIN dek_wraps w ON w.person_id = p.id AND w.admin_id = ${s.id} ORDER BY p.id`;
    // Personal notes (journal) stay with the person.
    const snaps = await sql`SELECT id, person_id, round_id, kind, status, ct, saved_by_kind, saved_by_id, saved_at FROM snapshots WHERE kind <> 'journal' ORDER BY saved_at`;
    return { rounds, admins, people, snapshots: snaps };
  }
  const me = await sql`SELECT id, meta FROM people WHERE id = ${s.id} AND active`;
  if (!me[0]) fail(401, "Not found");
  const all = await sql`SELECT id, person_id, round_id, kind, status, ct, saved_by_kind, saved_by_id, saved_at FROM snapshots
    WHERE person_id = ${s.id} AND kind <> 'adminnote' ORDER BY saved_at`;
  // Lead ratings stay hidden until both sides have submitted in that round.
  const submitted = (round, kind) => all.some((x) => x.round_id === round && x.kind === kind && x.status === "submitted");
  const snapshots = all.filter((x) => x.kind !== "lead" || (x.status === "submitted" && submitted(x.round_id, "self")));
  return { rounds, admins, me: me[0], snapshots };
}

async function save(s, { person_id, round_id = null, kind, status = "draft", ct }) {
  if (!ct || typeof ct !== "string" || ct.length > 200000) fail(400, "Bad data");
  if (!["draft", "submitted"].includes(status)) fail(400, "Bad status");
  if (round_id !== null) {
    const r = await sql`SELECT status, mode FROM rounds WHERE id = ${round_id}`;
    if (!r[0]) fail(400, "No such round");
    if (r[0].status !== "open") fail(409, "This round is closed.");
    if (kind === "lead" && r[0].mode === "self") fail(409, "This round is self-assessment only.");
  }
  if (s.k === "person") {
    if (person_id !== s.id) fail(403, "Not your record");
    if (!KINDS_PERSON.includes(kind)) fail(403, "Not allowed");
    if (kind === "self") {
      if (round_id === null && status !== "draft") fail(400, "Submit needs an open round");
      if (round_id !== null) {
        const done = await sql`SELECT 1 FROM snapshots WHERE person_id = ${person_id} AND round_id = ${round_id} AND kind = 'self' AND status = 'submitted' LIMIT 1`;
        if (done[0]) fail(409, "Your ratings are already submitted for this round.");
      }
    } else if (status !== "draft") fail(400, "Bad status");
  } else {
    if (!KINDS_ADMIN.includes(kind)) fail(403, "Not allowed");
    if (kind === "lead" && round_id === null) fail(400, "Lead ratings need an open round");
    const p = await sql`SELECT 1 FROM people WHERE id = ${person_id}`;
    if (!p[0]) fail(400, "No such person");
  }
  const row = await sql`INSERT INTO snapshots (person_id, round_id, kind, status, ct, saved_by_kind, saved_by_id)
    VALUES (${person_id}, ${round_id}, ${kind}, ${status}, ${ct}, ${s.k}, ${s.id}) RETURNING id, saved_at`;
  return row[0];
}

async function adminAction(s, body) {
  if (s.k !== "admin") fail(403, "Admin only");
  switch (body.action) {
    case "open_round": {
      if (await openRound()) fail(409, "A round is already open.");
      const label = String(body.label || "").trim().slice(0, 60);
      if (!label) fail(400, "Give the round a name");
      const mode = body.mode === "self" ? "self" : "full";
      return (await sql`INSERT INTO rounds (label, opened_by, mode) VALUES (${label}, ${s.id}, ${mode}) RETURNING *`)[0];
    }
    case "close_round":
      return (await sql`UPDATE rounds SET status = 'closed', closed_at = now() WHERE id = ${body.id} AND status = 'open' RETURNING *`)[0] || fail(409, "Not open");
    case "add_person": {
      const p = (await sql`INSERT INTO people (meta) VALUES (${body.meta}) RETURNING id`)[0];
      await sql`INSERT INTO dek_wraps (person_id, admin_id, wrapped) VALUES (${p.id}, ${s.id}, ${body.wrapped})`;
      return p;
    }
    case "update_meta":
      await sql`UPDATE people SET meta = ${body.meta} WHERE id = ${body.person_id}`;
      return { ok: true };
    case "set_active":
      await sql`UPDATE people SET active = ${!!body.active} WHERE id = ${body.person_id}`;
      return { ok: true };
    case "set_pass": {
      const h = sha(body.token);
      const clash = await sql`SELECT 1 FROM admins WHERE auth_hash = ${h} UNION ALL SELECT 1 FROM people WHERE auth_hash = ${h} AND id <> ${body.person_id}`;
      if (clash[0]) fail(409, "Try again: passphrase clash");
      await sql`UPDATE people SET auth_hash = ${h}, enc_salt = ${body.enc_salt}, dek_person = ${body.dek_person} WHERE id = ${body.person_id}`;
      return { ok: true };
    }
    case "revoke_pass":
      await sql`UPDATE people SET auth_hash = NULL, enc_salt = NULL, dek_person = NULL WHERE id = ${body.person_id}`;
      return { ok: true };
    default:
      fail(400, "Unknown action");
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method !== "POST") fail(405, "POST only");
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    if (body.action === "login") return res.status(200).json(await login(body));
    const s = verify((req.headers.authorization || "").replace(/^Bearer /, ""));
    if (!s) fail(401, "Please sign in again.");
    if (body.action === "state") return res.status(200).json(await state(s));
    if (body.action === "save") return res.status(200).json(await save(s, body));
    return res.status(200).json(await adminAction(s, body));
  } catch (e) {
    const code = e instanceof HttpError ? e.code : 500;
    if (code === 500) console.error(e);
    return res.status(code).json({ error: code === 500 ? "Something went wrong on the server." : e.message });
  }
}
