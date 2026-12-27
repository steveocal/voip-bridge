import type { Env, D1PreparedStatement } from "./types";
import { ariRecordingFile } from "./asterisk";
import { groupCallLegs, handlingExtension } from "./calllegs";

// ── Odoo XML-RPC client (hand-rolled, no library) ────────────

export interface OdooResult {
  parsed: unknown;
  _xml: string;
  fault?: string;
}

export async function odooAuth(env: Env): Promise<number | null> {
  try {
    const url = `${env.ODOO_URL}/xmlrpc/2/common`;
    const body = authRequest(env.ODOO_DB, env.ODOO_USER, env.ODOO_PASS);
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "text/xml" }, body });
    const text = await res.text();
    const uid = parseXmlrpcResponse(text);
    return typeof uid === "number" ? uid : null;
  } catch (e) {
    console.error("odooAuth failed:", e);
    return null;
  }
}

/**
 * execute_kw call. `args` is the list of positional args passed to the model
 * method; `kwargs` is an optional dict of keyword args (e.g. search_read's
 * {fields, limit}).
 */
export async function odooCall(
  env: Env,
  uid: number,
  model: string,
  method: string,
  args: unknown[],
  kwargs?: Record<string, unknown>,
): Promise<OdooResult> {
  const url = `${env.ODOO_URL}/xmlrpc/2/object`;
  const body = executeKwRequest(env.ODOO_DB, String(uid), env.ODOO_PASS, model, method, args, kwargs);
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "text/xml" }, body });
  const text = await res.text();
  try {
    const parsed = parseXmlrpcResponse(text);
    return { parsed, _xml: text.substring(0, 800) };
  } catch (e) {
    return { parsed: null, _xml: text.substring(0, 800), fault: String(e) };
  }
}

function authRequest(db: string, user: string, pass: string): string {
  return `<?xml version="1.0"?>
<methodCall>
  <methodName>authenticate</methodName>
  <params>
    <param><value><string>${escapeXml(db)}</string></value></param>
    <param><value><string>${escapeXml(user)}</string></value></param>
    <param><value><string>${escapeXml(pass)}</string></value></param>
    <param><value><struct/></value></param>
  </params>
</methodCall>`;
}

function executeKwRequest(
  db: string,
  uid: string,
  pass: string,
  model: string,
  method: string,
  args: unknown[],
  kwargs?: Record<string, unknown>,
): string {
  const argsXml = args.map(a => xmlrpcValue(a)).join("");
  const kwParam = kwargs ? `<param>${xmlrpcValue(kwargs)}</param>` : "";
  return `<?xml version="1.0"?>
<methodCall>
  <methodName>execute_kw</methodName>
  <params>
    <param><value><string>${escapeXml(db)}</string></value></param>
    <param><value><int>${uid}</int></value></param>
    <param><value><string>${escapeXml(pass)}</string></value></param>
    <param><value><string>${escapeXml(model)}</string></value></param>
    <param><value><string>${escapeXml(method)}</string></value></param>
    <param><value><array><data>${argsXml}</data></array></value></param>
    ${kwParam}
  </params>
</methodCall>`;
}

function xmlrpcValue(v: unknown): string {
  if (typeof v === "string") return `<value><string>${escapeXml(v)}</string></value>`;
  if (typeof v === "number") return Number.isInteger(v) ? `<value><int>${v}</int></value>` : `<value><double>${v}</double></value>`;
  if (typeof v === "boolean") return `<value><boolean>${v ? 1 : 0}</boolean></value>`;
  if (Array.isArray(v)) return `<value><array><data>${v.map(xmlrpcValue).join("")}</data></array></value>`;
  if (v === null || v === undefined) return "<value><nil/></value>";
  if (typeof v === "object") {
    return `<value><struct>${Object.entries(v as Record<string, unknown>).map(([k, val]) =>
      `<member><name>${escapeXml(k)}</name>${xmlrpcValue(val)}</member>`
    ).join("")}</struct></value>`;
  }
  return `<value><string>${escapeXml(String(v))}</string></value>`;
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function decodeXml(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Recursive XML-RPC value parser. Handles nested struct/array/value with
 * explicit position tracking (regex alone cannot handle nesting).
 */
function parseXmlrpcResponse(xml: string): unknown {
  const faultStart = xml.indexOf("<fault>");
  const paramStart = xml.indexOf("<param>");
  if (faultStart !== -1 && (paramStart === -1 || faultStart < paramStart)) {
    const fs = xml.slice(faultStart + 7, xml.indexOf("</fault>", faultStart));
    const fault = parseValue(fs);
    const f = (fault ?? {}) as Record<string, unknown>;
    throw new Error(`XML-RPC fault ${f.faultCode}: ${String(f.faultString ?? "").slice(0, 400)}`);
  }
  if (paramStart === -1) return null;
  const inner = xml.slice(paramStart + 7, xml.lastIndexOf("</param>"));
  return parseValue(inner);
}

function parseValue(xml: string): unknown {
  let pos = 0;
  const n = xml.length;

  function skipWs() { while (pos < n && /\s/.test(xml[pos])) pos++; }
  function starts(s: string) { return xml.startsWith(s, pos); }
  function readUntil(close: string): string {
    const idx = xml.indexOf(close, pos);
    if (idx === -1) { const s = xml.slice(pos); pos = n; return s; }
    const s = xml.slice(pos, idx);
    pos = idx + close.length;
    return s;
  }

  function parse(): unknown {
    skipWs();
    if (starts("<value>")) {
      pos += 7;
      const v = parse();
      skipWs();
      if (starts("</value>")) pos += 8;
      return v;
    }
    if (starts("<string>")) {
      pos += 8;
      return decodeXml(readUntil("</string>"));
    }
    if (starts("<int>")) {
      pos += 5;
      return parseInt(readUntil("</int>").trim(), 10);
    }
    if (starts("<i4>")) {
      pos += 4;
      return parseInt(readUntil("</i4>").trim(), 10);
    }
    if (starts("<boolean>")) {
      pos += 9;
      return readUntil("</boolean>").trim() === "1";
    }
    if (starts("<double>")) {
      pos += 8;
      return parseFloat(readUntil("</double>"));
    }
    if (starts("<nil/>") || starts("<nil />")) {
      pos = xml.indexOf("/>", pos) + 2;
      return null;
    }
    if (starts("<struct>")) {
      pos += 8;
      const obj: Record<string, unknown> = {};
      for (;;) {
        skipWs();
        if (starts("</struct>")) { pos += 9; break; }
        if (starts("<member>")) {
          pos += 8;
          skipWs();
          let name = "";
          if (starts("<name>")) { pos += 6; name = readUntil("</name>"); }
          skipWs();
          const val = parse();
          obj[decodeXml(name)] = val;
          skipWs();
          if (starts("</member>")) pos += 9;
        } else if (pos >= n) {
          break;
        } else {
          pos++;
        }
      }
      return obj;
    }
    if (starts("<array>")) {
      pos += 7;
      const arr: unknown[] = [];
      for (;;) {
        skipWs();
        if (starts("</array>")) { pos += 8; break; }
        if (starts("<data>")) { pos += 6; continue; }
        if (starts("</data>")) { pos += 7; continue; }
        if (starts("<value>")) { arr.push(parse()); continue; }
        if (pos >= n) break;
        pos++;
      }
      return arr;
    }
    if (pos >= n) return null;
    pos++;
    return null;
  }

  return parse();
}

// ── Caller lookup via Odoo ────────────────────────────────────

/** Comparable key for a phone number: its last 9 digits. Same key whether
 *  it arrives as "441283246490" (Asterisk), "+44 1283 246490" or
 *  "01283 246490" (how Odoo contacts are usually typed). "" for anything
 *  too short to be a real outside number (extensions, "unknown"). */
export function phoneKey(number: string): string {
  const digits = (number || "").replace(/\D/g, "");
  return digits.length >= 7 ? digits.slice(-9) : "";
}

/** How a new contact's number is stored: UK numbers in the domestic "0..."
 *  form the existing contacts use, anything else international "+...". */
export function displayNumber(number: string): string {
  const digits = (number || "").replace(/\D/g, "");
  if (digits.startsWith("44") && digits.length > 10) return "0" + digits.slice(2);
  if (digits.startsWith("0")) return digits;
  // voip.ms hands North American callers over as bare 10-digit NANP numbers.
  if (digits.length === 10) return "+1" + digits;
  return digits.length > 10 ? "+" + digits : digits;
}

/** SQL for phoneKey() over a column: strip the usual punctuation, keep the last 9. */
export function sqlPhoneKey(col: string): string {
  let e = col;
  for (const ch of [" ", "-", "+", "(", ")", ".", "/"]) e = `REPLACE(${e}, '${ch}', '')`;
  return `substr(${e}, -9)`;
}

/** The D1 contact cache's match for a phoneKey (no Odoo round-trip). */
export async function findCachedContact(env: Env, key: string): Promise<Contact | null> {
  return await env.DB.prepare(
    `SELECT id, name, phone, mobile, email FROM contacts
     WHERE active = 1 AND (${sqlPhoneKey("phone")} = ?1 OR ${sqlPhoneKey("mobile")} = ?1)
     ORDER BY id LIMIT 1`
  ).bind(key).first<Contact>();
}

export async function lookupCaller(env: Env, number: string) {
  const key = phoneKey(number);
  if (!key) return null;
  // Odoo numbers are free text ("01283 246490", "+44 (0)1283-246490"), so a
  // plain substring search on the digits misses most of them. Put a
  // wildcard between every digit of the key so any spacing/punctuation
  // matches, then confirm the hit by comparing keys here.
  const pattern = "%" + key.split("").join("%") + "%";
  try {
    const uid = await odooAuth(env);
    if (!uid) return null;
    const result = await odooCall(env, uid, "res.partner", "search_read",
      [["|", ["phone", "=ilike", pattern], ["mobile", "=ilike", pattern]]],
      { fields: ["id", "name", "company_type", "is_company", "phone", "mobile", "email", "website", "vat", "function", "city", "active"], limit: 10 });
    const partners = ((result.parsed ?? []) as unknown as Contact[]).map(normalizeContact);
    const hit = partners.find(p => phoneKey(p.phone ?? "") === key || phoneKey(p.mobile ?? "") === key) ?? null;
    // Cache it so the call-history join (contacts table) can show the name.
    if (hit) { try { await upsertContacts(env, [hit]); } catch (e) { console.error("Contact cache write failed:", e); } }
    return hit;
  } catch (e) {
    console.error("Odoo lookup failed:", e);
    return null;
  }
}

/** New res.partner for a number nobody's saved yet, named "dd/mm/yy number"
 *  so it's easy to find and rename later (or knownName, when the caller gave
 *  one, e.g. a website callback request). Written to Odoo and the D1 cache. */
export async function createContactForNumber(env: Env, number: string, when = Date.now(), knownName?: string): Promise<Contact | null> {
  const phone = displayNumber(number);
  const date = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit", timeZone: "Europe/London" }).format(new Date(when));
  const name = knownName || `${date} ${phone}`;
  const uid = await odooAuth(env);
  if (!uid) return null;
  const r = await odooCall(env, uid, "res.partner", "create", [{ name, phone }]);
  if (r.fault || typeof r.parsed !== "number") { console.error("Odoo contact create failed:", r.fault ?? r._xml); return null; }
  const contact = normalizeContact({ id: r.parsed, name, phone, active: true });
  await upsertContacts(env, [contact]);
  return contact;
}

/** Rename a contact in Odoo, then mirror it into the D1 cache. */
export async function renameContact(env: Env, id: number, name: string): Promise<boolean> {
  const uid = await odooAuth(env);
  if (!uid) return false;
  const r = await odooCall(env, uid, "res.partner", "write", [[id], { name }]);
  if (r.fault || r.parsed !== true) { console.error("Odoo contact rename failed:", r.fault ?? r._xml); return false; }
  await env.DB.prepare("UPDATE contacts SET name=?1, updated_at=?2 WHERE id=?3").bind(name, Date.now(), id).run();
  return true;
}

// ── Activities (all of a user's open Odoo activities) ─────────

export interface UserActivity {
  id: number;
  summary: string;
  type: string;             // activity type name, e.g. Call, Meeting, To-Do
  kind: string;             // its category: phonecall | meeting | upload_file | default …
  note: string;
  deadline: string;
  state: string;            // overdue | today | planned
  record_name: string;
  res_model: string;
  res_id: number;
  partner: { id: number; name: string } | null;
  phone: string;
}

const ACTIVITY_PHONE_FIELDS = ["phone", "mobile", "partner_phone"];

/** A user's open activities of every type, soonest first, each with the
 *  number to ring: the record's own phone fields, else its contact's. */
export async function userActivities(env: Env, userId: number, limit = 100): Promise<UserActivity[]> {
  const uid = await odooAuth(env);
  if (!uid) throw new Error("Odoo unavailable");
  const r = await odooCall(env, uid, "mail.activity", "search_read",
    [[["user_id", "=", userId]]],
    { fields: ["summary", "note", "date_deadline", "state", "res_model", "res_id", "res_name", "activity_type_id"], order: "date_deadline, id", limit });
  if (r.fault) throw new Error(r.fault);
  const acts = (r.parsed ?? []) as Array<Record<string, unknown>>;

  // Each activity type's category, so the list can tell calls from meetings.
  const typeIds = [...new Set(acts.map(a => Array.isArray(a.activity_type_id) ? a.activity_type_id[0] as number : 0).filter(Boolean))];
  const kinds = new Map<number, string>();
  if (typeIds.length) {
    const tr = await odooCall(env, uid, "mail.activity.type", "read", [typeIds], { fields: ["category"] });
    for (const t of (tr.parsed ?? []) as Array<Record<string, unknown>>) kinds.set(t.id as number, s(t.category));
  }

  // Phone fields of each record, a read per model.
  const records = new Map<string, Record<string, unknown>>();
  const byModel = new Map<string, number[]>();
  for (const a of acts) {
    const m = s(a.res_model);
    if (!byModel.has(m)) byModel.set(m, []);
    byModel.get(m)!.push(a.res_id as number);
  }
  const unreadable = new Set<string>();
  for (const [model, ids] of byModel) {
    const fg = await odooCall(env, uid, model, "fields_get", [], { attributes: ["type"] });
    const have = (fg.parsed ?? {}) as Record<string, unknown>;
    const fields = [...ACTIVITY_PHONE_FIELDS, "partner_id"].filter(f => f in have);
    const rr = await odooCall(env, uid, model, "read", [ids], { fields: [...fields, "display_name"] });
    // An access error on one model must not hide its activities: they
    // are still listed, just without a number to ring.
    if (rr.fault) { console.error(`Activities: cannot read ${model}:`, rr.fault); unreadable.add(model); continue; }
    for (const rec of (rr.parsed ?? []) as Array<Record<string, unknown>>) records.set(`${model}:${rec.id}`, rec);
  }
  // Contacts of records without a number of their own.
  const partnerIds = new Set<number>();
  for (const rec of records.values()) {
    if (!ACTIVITY_PHONE_FIELDS.some(f => rec[f]) && Array.isArray(rec.partner_id)) partnerIds.add(rec.partner_id[0] as number);
  }
  const partners = new Map<number, Record<string, unknown>>();
  if (partnerIds.size) {
    const pr = await odooCall(env, uid, "res.partner", "read", [[...partnerIds]], { fields: ["phone", "mobile"] });
    for (const p of (pr.parsed ?? []) as Array<Record<string, unknown>>) partners.set(p.id as number, p);
  }

  const out: UserActivity[] = [];
  for (const a of acts) {
    const model = s(a.res_model), resId = a.res_id as number;
    const rec = records.get(`${model}:${resId}`) ?? (unreadable.has(model) ? { display_name: a.res_name } : undefined);
    if (!rec) continue; // record deleted
    let phone = "";
    for (const f of ACTIVITY_PHONE_FIELDS) if (rec[f]) { phone = s(rec[f]); break; }
    let partner: UserActivity["partner"] = null;
    if (model === "res.partner") partner = { id: resId, name: s(rec.display_name) };
    else if (Array.isArray(rec.partner_id)) partner = { id: rec.partner_id[0] as number, name: s(rec.partner_id[1]) };
    if (!phone && partner) {
      const p = model === "res.partner" ? rec : partners.get(partner.id);
      if (p) phone = s(p.phone) || s(p.mobile);
    }
    const type = Array.isArray(a.activity_type_id) ? s(a.activity_type_id[1]) : "";
    out.push({
      id: a.id as number,
      summary: s(a.summary) || type || "Activity",
      type,
      kind: Array.isArray(a.activity_type_id) ? kinds.get(a.activity_type_id[0] as number) || "default" : "default",
      note: s(a.note).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140),
      deadline: s(a.date_deadline),
      state: s(a.state),
      record_name: s(rec.display_name) || s(a.res_name),
      res_model: model,
      res_id: resId,
      partner,
      phone,
    });
  }
  return out;
}

/** Mark one of a user's activities done (it moves to the record's chatter). */
export async function activityDone(env: Env, userId: number, id: number, feedback = ""): Promise<boolean> {
  const uid = await odooAuth(env);
  if (!uid) return false;
  const mine = await odooCall(env, uid, "mail.activity", "search_count", [[["id", "=", id], ["user_id", "=", userId]]]);
  if (mine.parsed !== 1) return false;
  const r = await odooCall(env, uid, "mail.activity", "action_feedback", [[id]], feedback ? { feedback } : {});
  // Some versions return None, which XML-RPC can't send back; the work is done by then.
  if (r.fault && !/marshal None/.test(r.fault)) { console.error("Odoo activity done failed:", r.fault); return false; }
  return true;
}

// ── Contact search + D1 cache (Phase 1) ───────────────────────

export interface Contact {
  id: number;
  name: string;
  company_type?: string;
  is_company?: boolean;
  phone?: string;
  mobile?: string;
  email?: string;
  website?: string;
  vat?: string;
  function?: string;
  city?: string;
  active?: boolean;
}

/** Live search of res.partner in Odoo, with write-through cache to D1. */
export async function searchContacts(env: Env, query = "", limit = 50): Promise<Contact[]> {
  const uid = await odooAuth(env);
  if (!uid) return [];

  let domain: unknown[];
  if (query.trim()) {
    const q = query.trim();
    // Flat prefix OR (nested OR lists are invalid in Odoo): name OR phone OR mobile OR email
    domain = ["|", "|", "|",
      ["name", "=ilike", `%${q}%`],
      ["phone", "=ilike", `%${q}%`],
      ["mobile", "=ilike", `%${q}%`],
      ["email", "=ilike", `%${q}%`]];
  } else {
    domain = [];
  }

  try {
    const result = await odooCall(env, uid, "res.partner", "search_read",
      [domain],
      { fields: ["id", "name", "company_type", "is_company", "phone", "mobile", "email", "website", "vat", "function", "city", "active"], limit });

    // Normalize: Odoo returns `false` for empty char fields — coerce to "".
    const contacts = ((result.parsed ?? []) as unknown as Contact[]).map(normalizeContact);

    // Write-through cache: upsert into D1 contacts table (best-effort).
    try {
      await upsertContacts(env, contacts);
    } catch (e) {
      console.error("Contact cache write failed:", e);
    }

    return contacts;
  } catch (e) {
    console.error("Odoo contact search failed:", e);
    // Fall back to whatever is in the D1 cache.
    const cached = await env.DB.prepare(
      `SELECT id, name, company_type, is_company, phone, mobile, email, website, vat, function, city, active
       FROM contacts WHERE name LIKE ?1 OR phone LIKE ?1 OR mobile LIKE ?1 OR email LIKE ?1
       ORDER BY name LIMIT ?2`
    ).bind(`%${query}%`, limit).all<Record<string, unknown>>();
    return (cached.results || []) as unknown as Contact[];
  }
}

// ── Contact normalization + bulk upsert ───────────────────────

/** Coerce Odoo's `false`-for-empty values into clean strings/bools. */
function normalizeContact(c: Contact): Contact {
  return {
    id: c.id,
    name: c.name ? String(c.name) : "",
    company_type: c.company_type ? String(c.company_type) : "",
    is_company: !!c.is_company,
    phone: c.phone ? String(c.phone) : "",
    mobile: c.mobile ? String(c.mobile) : "",
    email: c.email ? String(c.email) : "",
    website: c.website ? String(c.website) : "",
    vat: c.vat ? String(c.vat) : "",
    function: c.function ? String(c.function) : "",
    city: c.city ? String(c.city) : "",
    active: c.active === undefined ? true : !!c.active,
  };
}

/** Contacts the Odoo addon sends when they're created or edited there
 *  (POST /odoo/contacts): raw res.partner reads, cached as they are. */
export async function cacheOdooContacts(env: Env, raw: unknown[]): Promise<number> {
  const contacts = raw
    .filter((c): c is Contact => !!c && typeof c === "object" && Number.isInteger((c as Contact).id) && (c as Contact).id > 0)
    .map(normalizeContact);
  await upsertContacts(env, contacts);
  return contacts.length;
}

/** Upsert a batch of contacts into D1. D1 caps bound params at 100/query, so
 * each statement carries ≤7 rows (91 params) and statements run via batch(). */
export async function upsertContacts(env: Env, contacts: Contact[]): Promise<void> {
  if (!contacts.length) return;
  const cols = ["id", "name", "company_type", "is_company", "phone", "mobile", "email", "website", "vat", "function", "city", "active", "updated_at"];
  const now = Date.now();
  const statements: D1PreparedStatement[] = [];
  for (let i = 0; i < contacts.length; i += 7) {
    const chunk = contacts.slice(i, i + 7);
    const rowPh = chunk.map(() => `(${cols.map(() => "?").join(",")})`).join(",");
    const sql = `INSERT INTO contacts (${cols.join(",")}) VALUES ${rowPh}
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name, company_type=excluded.company_type, is_company=excluded.is_company,
      phone=excluded.phone, mobile=excluded.mobile, email=excluded.email, website=excluded.website,
      vat=excluded.vat, function=excluded.function, city=excluded.city, active=excluded.active,
      updated_at=excluded.updated_at`;
    const params: unknown[] = [];
    for (const c of chunk) {
      params.push(c.id, c.name, c.company_type ?? "", c.is_company ? 1 : 0, c.phone ?? "", c.mobile ?? "", c.email ?? "", c.website ?? "", c.vat ?? "", c.function ?? "", c.city ?? "", c.active ? 1 : 0, now);
    }
    statements.push(env.DB.prepare(sql).bind(...params));
  }
  for (let i = 0; i < statements.length; i += 100) {
    await env.DB.batch(statements.slice(i, i + 100));
  }
}

// ── Bulk sync: Odoo → D1 ──────────────────────────────────────

/** Coerce a value to string ("" for false/null/undefined). */
function s(v: unknown): string { return v ? String(v) : ""; }

/** Extract the id from a many2one ([id, name] array) or scalar, else null. */
function idOrNull(v: unknown): number | null {
  if (Array.isArray(v)) return typeof v[0] === "number" ? v[0] : null;
  if (typeof v === "number") return v;
  return null;
}

/** Odoo datetime string ("YYYY-MM-DD HH:MM:SS", UTC) → epoch ms, else null. */
function dt(v: unknown): number | null {
  if (!v) return null;
  const t = Date.parse(String(v).replace(" ", "T") + "Z");
  return Number.isNaN(t) ? null : t;
}

/** Bulk-sync all active res.partner rows into the D1 contacts cache. */
export async function syncContacts(env: Env): Promise<{ total: number; synced: number; removed: number }> {
  const uid = await odooAuth(env);
  if (!uid) return { total: 0, synced: 0, removed: 0 };
  const fields = ["id", "name", "company_type", "is_company", "phone", "mobile", "email", "website", "vat", "function", "city", "active"];
  const BATCH = 500;
  let offset = 0, synced = 0;
  const seen = new Set<number>();
  for (;;) {
    // Archived ones too (they keep active = 0), so only contacts really
    // deleted in Odoo are missing from the read.
    const r = await odooCall(env, uid, "res.partner", "search_read",
      [[]], { fields, limit: BATCH, offset, order: "id", context: { active_test: false } });
    // A failed page must not look like the end of the list: everything
    // after it would be pruned below.
    if (r.fault || !Array.isArray(r.parsed)) throw new Error(`res.partner read failed: ${r.fault ?? "no result"}`);
    const partners = r.parsed as unknown as Contact[];
    if (!partners.length) break;
    await upsertContacts(env, partners.map(normalizeContact));
    for (const p of partners) seen.add(p.id);
    synced += partners.length;
    if (partners.length < BATCH) break;
    offset += BATCH;
  }
  // Contacts deleted in Odoo while the worker didn't hear about it.
  let removed = 0;
  if (seen.size) {
    const { results } = await env.DB.prepare("SELECT id FROM contacts").all<{ id: number }>();
    const gone = (results ?? []).map(r => r.id).filter(id => !seen.has(id));
    removed = await forgetContacts(env, gone);
  }
  return { total: synced, synced, removed };
}

// ── Deleted in Odoo → gone from D1 ────────────────────────────

/** Drop contacts deleted in Odoo: the cached contact and its cached
 *  messages. Their calls stay (as in Odoo) but no longer point at them. */
export async function forgetContacts(env: Env, ids: number[]): Promise<number> {
  ids = [...new Set(ids.filter(id => Number.isInteger(id) && id > 0))];
  let removed = 0;
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const ph = chunk.map((_, j) => `?${j + 1}`).join(",");
    const [del] = await env.DB.batch([
      env.DB.prepare(`DELETE FROM contacts WHERE id IN (${ph})`).bind(...chunk),
      env.DB.prepare(`UPDATE call_log SET partner_id = NULL WHERE partner_id IN (${ph})`).bind(...chunk),
      env.DB.prepare(`DELETE FROM messages WHERE contact_id IN (${ph})`).bind(...chunk),
    ]);
    removed += Number(del.meta.changes) || 0;
  }
  return removed;
}

/** Drop calls deleted in Odoo, by the Asterisk id Odoo knows them by
 *  (bridge_call_id: the call's first leg). Every leg goes, with its notes,
 *  transcript and History swipes. */
export async function forgetCalls(env: Env, callIds: string[]): Promise<number> {
  const rowIds = new Set<number>();
  for (const callId of new Set(callIds.filter(Boolean))) {
    for (const leg of await callLegs(env, callId)) rowIds.add(leg.id);
  }
  const ids = [...rowIds];
  let removed = 0;
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const ph = chunk.map((_, j) => `?${j + 1}`).join(",");
    const [, del] = await env.DB.batch([
      env.DB.prepare(`DELETE FROM call_hidden WHERE call_log_id IN (${ph})`).bind(...chunk),
      env.DB.prepare(`DELETE FROM call_log WHERE id IN (${ph})`).bind(...chunk),
    ]);
    removed += Number(del.meta.changes) || 0;
  }
  return removed;
}

/** Sync the most recent N voip.call rows into the D1 call_log cache. */
export async function syncCallLog(env: Env, limit = 100): Promise<number> {
  const uid = await odooAuth(env);
  if (!uid) return 0;
  const fields = ["id", "phone_number", "direction", "state", "partner_id", "user_id", "start_date", "end_date", "create_date", "write_date"];
  // Calls the worker pushed itself (bridge_call_id set) are already in
  // call_log as their Asterisk legs.
  const domain = await hasBridgeModule(env, uid) ? [["bridge_call_id", "=", false]] : [];
  const r = await odooCall(env, uid, "voip.call", "search_read",
    [domain], { fields, limit, order: "create_date desc" });
  const calls = ((r.parsed ?? []) as unknown as Array<Record<string, unknown>>);
  const statements: D1PreparedStatement[] = [];
  for (const c of calls) {
    statements.push(env.DB.prepare(
      `INSERT INTO call_log (odoo_id, phone_number, direction, state, partner_id, user_id, start_date, end_date, create_date, write_date)
       VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)
       ON CONFLICT(odoo_id) DO UPDATE SET
         phone_number=excluded.phone_number, direction=excluded.direction, state=excluded.state,
         partner_id=excluded.partner_id, user_id=excluded.user_id, start_date=excluded.start_date,
         end_date=excluded.end_date, create_date=excluded.create_date, write_date=excluded.write_date`
    ).bind(
      c.id as number,
      s(c.phone_number), s(c.direction), s(c.state),
      idOrNull(c.partner_id), idOrNull(c.user_id),
      dt(c.start_date), dt(c.end_date), dt(c.create_date), dt(c.write_date),
    ));
  }
  if (statements.length) await env.DB.batch(statements);
  return calls.length;
}

// ── Call history → Odoo voip.call ─────────────────────────────
// Every call the worker logs (call_id set) is mirrored into voip.call, so it
// shows in Odoo's own call history. Rows pulled *from* Odoo (call_id NULL,
// e.g. the Odoo softphone on ext 203) are never pushed back.
// The bridge_* / notes / transcript / recording fields come from the
// voip_bridge Odoo module (odoo/voip_bridge); until it is installed only the
// standard voip.call fields are written.

interface CallRow {
  id: number; call_id: string; odoo_id: number | null; phone_number: string | null; did: string | null;
  direction: string | null; state: string | null; partner_id: number | null;
  start_date: number | null; end_date: number | null; notes_html: string | null;
  transcript: string | null; recording: string | null; voicemail: number; extension: string | null;
  spam?: string | null;
  important?: number;
}

// Recordings are ~1 MB a minute (8 kHz 16-bit WAV). uploadRecording streams
// them from Asterisk to Odoo, so size only matters to Odoo's own upload limit.
const MAX_RECORDING_BYTES = 200 * 1024 * 1024;

function odooDatetime(ms: number | null): string | false {
  return ms ? new Date(ms).toISOString().slice(0, 19).replace("T", " ") : false;
}

// Multiple of 3 bytes, so each chunk's base64 has no padding and the chunks
// concatenate into one valid base64 string.
const B64_CHUNK = 3 * 0x4000;

function toBase64(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** voip.call.write of the recording, streamed straight from Asterisk's
 *  response (`size` bytes) into the XML-RPC body as base64. Building the body
 *  as one string ran a 12-minute call out of Worker memory, and even holding
 *  the raw audio failed at 23 MB. */
async function uploadRecording(env: Env, uid: number, model: string, odooId: number, audio: ReadableStream<Uint8Array>, size: number, filename: string): Promise<void> {
  const MARK = "@@RECORDING@@";
  const body = executeKwRequest(env.ODOO_DB, String(uid), env.ODOO_PASS, model, "write",
    [[odooId], { recording: MARK, recording_filename: filename }]);
  const enc = new TextEncoder();
  const [head, tail] = body.split(MARK).map(part => enc.encode(part));
  const b64Len = Math.ceil(size / 3) * 4;
  const stream = new FixedLengthStream(head.length + b64Len + tail.length);
  const writer = stream.writable.getWriter();
  const write = (async () => {
    await writer.write(head);
    // Encode whole multiples of 3 bytes as they arrive; carry the rest over.
    let carry = new Uint8Array(0);
    const reader = audio.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const buf = new Uint8Array(carry.length + value.length);
      buf.set(carry); buf.set(value, carry.length);
      const whole = buf.length - (buf.length % 3);
      for (let i = 0; i < whole; i += B64_CHUNK) await writer.write(enc.encode(toBase64(buf.subarray(i, Math.min(i + B64_CHUNK, whole)))));
      carry = buf.slice(whole);
    }
    if (carry.length) await writer.write(enc.encode(toBase64(carry)));
    await writer.write(tail);
    await writer.close();
  })();
  const [res] = await Promise.all([
    fetch(`${env.ODOO_URL}/xmlrpc/2/object`, { method: "POST", headers: { "Content-Type": "text/xml" }, body: stream.readable }),
    write,
  ]);
  const text = await res.text();
  try { parseXmlrpcResponse(text); } catch (e) { throw new Error(`recording upload failed: ${e}`); }
}

// The phone_bridge addon's own call model, which replaces voip.call (and
// needs no Enterprise VoIP app) where it's installed.
async function hasPhoneBridge(env: Env, uid: number): Promise<boolean> {
  const r = await odooCall(env, uid, "phone_bridge.call", "fields_get", [["bridge_call_id"]], { attributes: ["type"] });
  return !!(r.parsed && typeof r.parsed === "object" && "bridge_call_id" in (r.parsed as object));
}

async function hasBridgeModule(env: Env, uid: number): Promise<boolean> {
  const r = await odooCall(env, uid, "voip.call", "fields_get", [["bridge_call_id"]], { attributes: ["type"] });
  return !!(r.parsed && typeof r.parsed === "object" && "bridge_call_id" in (r.parsed as object));
}

// Legs of a call are logged within seconds of each other, so an hour either
// side is plenty to find them all.
const LEG_WINDOW_MS = 60 * 60 * 1000;

/** call_id's row plus the other legs of the same call (see calllegs.ts). */
export async function callLegs(env: Env, callId: string): Promise<CallRow[]> {
  const row = await env.DB.prepare("SELECT * FROM call_log WHERE call_id = ?1").bind(callId).first<CallRow>();
  if (!row?.call_id) return [];
  if (row.direction === "outgoing" || !row.phone_number) return [row];
  const key = phoneKey(row.phone_number);
  if (!key) return [row];
  const start = row.start_date ?? 0;
  const { results } = await env.DB.prepare(
    `SELECT * FROM call_log WHERE call_id IS NOT NULL AND direction = 'incoming'
       AND start_date BETWEEN ?1 AND ?2 ORDER BY start_date DESC`
  ).bind(start - LEG_WINDOW_MS, start + LEG_WINDOW_MS).all<CallRow>();
  const near = (results ?? []).filter(r => phoneKey(r.phone_number ?? "") === key);
  return groupCallLegs(near).find(g => g.some(l => l.call_id === callId)) ?? [row];
}

/** Create or update the voip.call for one logged call (all its legs as one
 *  record). `withRecording` uploads the audio too, which is only worth it
 *  once the recording event has come. */
export async function pushCallToOdoo(env: Env, callId: string, withRecording = false): Promise<number | null> {
  const legs = await callLegs(env, callId);
  if (!legs.length) return null;
  // Likely spam (spam.ts) stays out of Odoo until someone says it isn't.
  if (legs.some(l => l.spam)) return null;
  const markSynced = () => env.DB.batch(legs.map(l =>
    env.DB.prepare("UPDATE call_log SET odoo_synced_at = ?1 WHERE call_id = ?2").bind(Date.now(), l.call_id)));
  // bridge_upsert gives the call to its extension's user in Odoo.
  const ext = handlingExtension(legs);
  const uid = await odooAuth(env);
  if (!uid) return null;
  const phoneBridge = await hasPhoneBridge(env, uid);
  const bridge = phoneBridge || await hasBridgeModule(env, uid);
  const model = phoneBridge ? "phone_bridge.call" : "voip.call";

  // Same choice of leg per field as mergeCallLegs in index.ts.
  const first = legs[0];  // oldest leg: its call_id identifies the call in Odoo
  const trunk = legs.find(l => l.did);
  const answered = legs.find(l => !l.did && (l.state === "terminated" || l.state === "ongoing"));
  const outcome = answered ?? trunk ?? first;
  const noted = legs.find(l => l.notes_html);
  const rec = legs.find(l => l.recording) ?? legs.find(l => l.transcript);

  const vals: Record<string, unknown> = {
    // voip.call requires a number; a blank one is a withheld caller ID.
    phone_number: first.phone_number || "Withheld",
    direction: first.direction === "outgoing" ? "outgoing" : "incoming",
    state: outcome.state || "calling",
    start_date: odooDatetime(Math.min(...legs.map(l => l.start_date || Infinity))),
    end_date: odooDatetime(outcome.end_date),
    partner_id: legs.find(l => l.partner_id)?.partner_id || false,
  };
  if (bridge) {
    Object.assign(vals, {
      bridge_call_id: first.call_id,
      [phoneBridge ? "did" : "bridge_did"]: trunk?.did || first.did || false,
      voicemail: legs.some(l => l.voicemail),
      notes: noted?.notes_html || false,
      transcript: rec?.transcript || false,
    });
    // bridge_upsert gives the call to the extension's Odoo user.
    if (phoneBridge && ext) vals.extension = ext;
    // Important (retention.ts). phone_bridge.call only: an addon too old to
    // know it ignores it, where voip.call would refuse the whole write.
    if (phoneBridge) vals.important = legs.some(l => Number(l.important));
  }

  // odoo_id is unique in call_log, so only the oldest leg holds it.
  let odooId = legs.find(l => l.odoo_id)?.odoo_id ?? null;
  if (phoneBridge) {
    // bridge_upsert finds the call by bridge_call_id. call_log.odoo_id holds
    // voip.call ids, so a phone_bridge.call id is never stored there.
    const r = await odooCall(env, uid, model, "bridge_upsert", [vals]);
    if (r.fault || typeof r.parsed !== "number") throw new Error(`phone_bridge.call upsert failed: ${r.fault ?? r._xml}`);
    await pushRecording(env, uid, model, r.parsed, withRecording ? rec : undefined);
    await markSynced();
    return r.parsed;
  }
  // Two events (hangup, recording) can both get here before either has
  // stored odoo_id, so look the call up by its Asterisk id before creating.
  if (!odooId && bridge) {
    const found = await odooCall(env, uid, "voip.call", "search", [[["bridge_call_id", "=", first.call_id]]], { limit: 1 });
    odooId = (found.parsed as number[] | null)?.[0] ?? null;
  }
  if (odooId) {
    const r = await odooCall(env, uid, "voip.call", "write", [[odooId], vals]);
    if (r.fault) throw new Error(`voip.call write failed: ${r.fault}`);
  } else {
    const r = await odooCall(env, uid, "voip.call", "create", [vals]);
    if (r.fault || typeof r.parsed !== "number") throw new Error(`voip.call create failed: ${r.fault ?? r._xml}`);
    odooId = r.parsed;
  }
  if (bridge) await pushRecording(env, uid, model, odooId, withRecording ? rec : undefined);
  const now = Date.now();
  await env.DB.batch([
    // syncCallLog may already have pulled the new voip.call in as its own
    // row; drop that copy so odoo_id stays unique.
    env.DB.prepare("DELETE FROM call_log WHERE odoo_id = ?1 AND call_id IS NULL").bind(odooId),
    env.DB.prepare("UPDATE call_log SET odoo_id = NULL WHERE odoo_id = ?1 AND call_id != ?2").bind(odooId, first.call_id),
    env.DB.prepare("UPDATE call_log SET odoo_id = ?1 WHERE call_id = ?2").bind(odooId, first.call_id),
    ...legs.map(l => env.DB.prepare("UPDATE call_log SET odoo_synced_at = ?1 WHERE call_id = ?2").bind(now, l.call_id)),
  ]);
  return odooId;
}

async function pushRecording(env: Env, uid: number, model: string, odooId: number, rec?: CallRow): Promise<void> {
  if (!rec?.recording) return;
  const res = await ariRecordingFile(env, rec.recording);
  const size = Number(res.headers.get("Content-Length")) || 0;
  if (!res.ok) console.error(`pushCallToOdoo: recording ${rec.recording}: Asterisk returned ${res.status}`);
  else if (size > MAX_RECORDING_BYTES) { console.error(`pushCallToOdoo: recording ${rec.recording} is ${size} bytes, not uploaded`); await res.body?.cancel(); }
  else if (!size || !res.body) console.error(`pushCallToOdoo: recording ${rec.recording}: no Content-Length`);
  else await uploadRecording(env, uid, model, odooId, res.body, size, `${rec.recording}.wav`);
}

// Rows the backfill still has to send. test-… rows are the seeded demo calls.
const UNSENT = "call_id IS NOT NULL AND odoo_synced_at IS NULL AND phone_number IS NOT NULL AND call_id NOT LIKE 'test-%'";

/** Push logged calls not yet in Odoo (oldest first), recordings included. */
export async function pushCallHistory(env: Env, limit = 20): Promise<{ pushed: number; failed: number; remaining: number }> {
  let pushed = 0, failed = 0;
  // Pushing a call marks all its legs, so pick the next unsent row each time
  // rather than a list up front (that would push multi-leg calls twice).
  const tried = new Set<string>();
  while (pushed + failed < limit) {
    const next = await env.DB.prepare(
      `SELECT call_id FROM call_log WHERE ${UNSENT} ORDER BY start_date LIMIT ?1`
    ).bind(tried.size + 1).all<{ call_id: string }>();
    const callId = (next.results ?? []).map(r => r.call_id).find(id => !tried.has(id));
    if (!callId) break;
    tried.add(callId);
    try { if (await pushCallToOdoo(env, callId, true)) pushed++; else failed++; }
    catch (e) { failed++; console.error(`pushCallHistory ${callId}:`, e); }
  }
  const left = await env.DB.prepare(`SELECT COUNT(*) AS n FROM call_log WHERE ${UNSENT}`).first<{ n: number }>();
  return { pushed, failed, remaining: left?.n ?? 0 };
}

// ── Sales / quotations (↔ Odoo sale.order) ────────────────────

export interface Quotation {
  id: number;
  name: string;
  state: string;
  amount_total: number;
  date_order?: string;
  items_summary?: string;
}

// Compact call-notes shorthand for our own product range — "{qty}-{suffix}"
// per order line, e.g. 2x IHP160 + 1x IBH1800 reads as "2-160 1-1.8".
// Anything not in this table (other products) falls back to its own
// internal reference/name rather than being silently dropped.
const ITEM_CODE_SHORTHAND: Record<string, string> = {
  IHP160: "160",
  IHP320: "320",
  IHP450: "450",
  IHP640: "640",
  IHP900: "900",
  IBH1800: "1.8",
  IBH2400: "2.4",
  IBH3200: "3.2",
};

// Odoo's product_id many2one label is normally "[DEFAULT_CODE] Product Name".
function extractProductCode(label: string): string | null {
  const m = /\[([A-Za-z0-9._-]+)\]/.exec(label);
  return m ? m[1] : null;
}

function fmtQty(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n);
}

/** sale.order.line for a batch of orders, reduced to the compact per-order
 *  items string described above. Best-effort — an empty map on failure just
 *  means quotations render without an items line, nothing else breaks. */
async function fetchOrderItemSummaries(env: Env, uid: number, orderIds: number[]): Promise<Map<number, string>> {
  const out = new Map<number, string>();
  if (!orderIds.length) return out;
  try {
    const r = await odooCall(env, uid, "sale.order.line", "search_read",
      [[["order_id", "in", orderIds], ["display_type", "=", false]]],
      { fields: ["order_id", "product_id", "product_uom_qty"], order: "id" });
    const lines = (r.parsed ?? []) as Array<Record<string, unknown>>;
    const byOrder = new Map<number, string[]>();
    for (const line of lines) {
      const orderId = idOrNull(line.order_id);
      if (orderId == null) continue;
      const productLabel = Array.isArray(line.product_id) ? s(line.product_id[1]) : "";
      const code = extractProductCode(productLabel);
      const qty = typeof line.product_uom_qty === "number" ? line.product_uom_qty : Number(line.product_uom_qty) || 0;
      const shorthand = code ? ITEM_CODE_SHORTHAND[code] : undefined;
      const label = code || productLabel || "?";
      const piece = shorthand ? `${fmtQty(qty)}-${shorthand}` : (qty > 0 ? `${fmtQty(qty)} x ${label}` : label);
      if (!byOrder.has(orderId)) byOrder.set(orderId, []);
      byOrder.get(orderId)!.push(piece);
    }
    for (const [orderId, pieces] of byOrder) out.set(orderId, pieces.join(" "));
  } catch (e) {
    console.error("Odoo order-line fetch failed:", e);
  }
  return out;
}

/** Live search of sale.order for a partner — best-effort (returns [] if the
 *  Sales app isn't installed or the lookup fails, rather than throwing). */
export async function searchQuotations(env: Env, partnerId: number, limit = 20): Promise<Quotation[]> {
  try {
    const uid = await odooAuth(env);
    if (!uid) return [];
    const r = await odooCall(env, uid, "sale.order", "search_read",
      [[["partner_id", "child_of", partnerId]]],
      { fields: ["id", "name", "state", "amount_total", "date_order"], limit, order: "date_order desc" });
    const orders = ((r.parsed ?? []) as unknown as Array<Record<string, unknown>>);
    const itemSummaries = await fetchOrderItemSummaries(env, uid, orders.map(o => o.id as number));
    return orders.map(o => ({
      id: o.id as number,
      name: s(o.name),
      state: s(o.state),
      amount_total: typeof o.amount_total === "number" ? o.amount_total : 0,
      date_order: s(o.date_order) || undefined,
      items_summary: itemSummaries.get(o.id as number) || undefined,
    }));
  } catch (e) {
    console.error("Odoo quotation search failed:", e);
    return [];
  }
}

export interface ContactTotals {
  sales_total: number | null;
  sales_count: number | null;
  invoiced_total: number | null;
}

/** Sum an Odoo model's money field over a domain; null if the lookup fails
 *  (app not installed, no access rights, …). */
async function sumField(env: Env, uid: number, model: string, domain: unknown[], field: string): Promise<{ total: number; count: number } | null> {
  try {
    const r = await odooCall(env, uid, model, "search_read", [domain], { fields: [field] });
    if (r.fault) { console.error(`Odoo ${model} sum failed:`, r.fault); return null; }
    const rows = (r.parsed ?? []) as Array<Record<string, unknown>>;
    let total = 0;
    for (const row of rows) total += typeof row[field] === "number" ? row[field] as number : 0;
    return { total, count: rows.length };
  } catch (e) {
    console.error(`Odoo ${model} sum failed:`, e);
    return null;
  }
}

/** Confirmed sales orders and posted invoices (net of credit notes) for a
 *  partner and its child contacts. */
export async function contactTotals(env: Env, partnerId: number): Promise<ContactTotals> {
  const uid = await odooAuth(env);
  if (!uid) return { sales_total: null, sales_count: null, invoiced_total: null };
  const [sales, invoiced] = await Promise.all([
    sumField(env, uid, "sale.order", [["partner_id", "child_of", partnerId], ["state", "in", ["sale", "done"]]], "amount_total"),
    sumField(env, uid, "account.move", [["partner_id", "child_of", partnerId], ["state", "=", "posted"], ["move_type", "in", ["out_invoice", "out_refund"]]], "amount_total_signed"),
  ]);
  return {
    sales_total: sales ? sales.total : null,
    sales_count: sales ? sales.count : null,
    invoiced_total: invoiced ? invoiced.total : null,
  };
}

// ── Contact messages (↔ Odoo mail.message) ────────────────────

export interface Message {
  id?: number;
  odoo_id?: number;
  gmail_id?: string;
  contact_id?: number;
  res_model?: string;
  res_id?: number;
  subject?: string;
  body?: string;
  email_from?: string;
  author_id?: number;
  message_type?: string;
  direction?: string;
  source?: string;
  date?: number;
  user_id?: number;    // Gmail rows: whose mailbox
}

// Our own outbound mail domains — used to infer message direction.
const OUR_SENDER = /(infraredheaterpanels\.co\.uk|infracool\.co\.uk|ihproducts\.co\.uk|systecgroup\.info)/i;

function directionFor(emailFrom: string): string | undefined {
  if (!emailFrom) return undefined;
  return OUR_SENDER.test(emailFrom) ? "outgoing" : "incoming";
}

/** Search Odoo mail.message for a partner thread (model='res.partner',
 *  res_id=partnerId), normalize, and write-through cache into D1. */
export async function searchContactMessages(env: Env, partnerId: number, limit = 50): Promise<Message[]> {
  const uid = await odooAuth(env);
  if (!uid) return [];
  const fields = ["id", "model", "res_id", "subject", "body", "email_from", "author_id", "message_type", "date"];
  const r = await odooCall(env, uid, "mail.message", "search_read",
    [["&", ["model", "=", "res.partner"], ["res_id", "=", partnerId]]],
    { fields, limit, order: "date desc" });
  const msgs = ((r.parsed ?? []) as unknown as Array<Record<string, unknown>>);
  const out: Message[] = msgs.map(m => ({
    odoo_id: m.id as number,
    contact_id: partnerId,
    res_model: s(m.model),
    res_id: typeof m.res_id === "number" ? m.res_id : undefined,
    subject: s(m.subject),
    body: s(m.body),
    email_from: s(m.email_from),
    author_id: idOrNull(m.author_id) ?? undefined,
    message_type: s(m.message_type),
    direction: directionFor(s(m.email_from)),
    source: "odoo",
    date: dt(m.date) ?? undefined,
  }));
  await upsertMessages(env, out);
  return out;
}

/** Upsert messages (Odoo or Gmail) into D1. D1 caps bound params at 100/query,
 *  so each statement is a single row (≤13 params) — no chunking needed. */
export async function upsertMessages(env: Env, msgs: Message[]): Promise<void> {
  if (!msgs.length) return;
  const statements: D1PreparedStatement[] = [];
  for (const m of msgs) {
    if (m.odoo_id != null) {
      statements.push(env.DB.prepare(
        `INSERT INTO messages (odoo_id, contact_id, res_model, res_id, subject, body, email_from, author_id, message_type, direction, source, date, updated_at)
         VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,'odoo',?11,?12)
         ON CONFLICT(odoo_id) DO UPDATE SET subject=excluded.subject, body=excluded.body, email_from=excluded.email_from, message_type=excluded.message_type, direction=excluded.direction, date=excluded.date, updated_at=excluded.updated_at`
      ).bind(m.odoo_id, m.contact_id ?? null, m.res_model ?? "", m.res_id ?? null, m.subject ?? "", m.body ?? "", m.email_from ?? "", m.author_id ?? null, m.message_type ?? "", m.direction ?? "", m.date ?? null, Date.now()));
    } else if (m.gmail_id != null) {
      statements.push(env.DB.prepare(
        `INSERT INTO messages (gmail_id, contact_id, subject, body, email_from, direction, source, date, updated_at, user_id)
         VALUES (?1,?2,?3,?4,?5,?6,'gmail',?7,?8,?9)
         ON CONFLICT(gmail_id) DO UPDATE SET subject=excluded.subject, body=excluded.body, email_from=excluded.email_from, direction=excluded.direction, date=excluded.date, updated_at=excluded.updated_at, user_id=excluded.user_id`
      ).bind(m.gmail_id, m.contact_id ?? null, m.subject ?? "", m.body ?? "", m.email_from ?? "", m.direction ?? "", m.date ?? null, Date.now(), m.user_id ?? null));
    }
  }
  if (statements.length) await env.DB.batch(statements);
}
