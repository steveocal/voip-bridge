import type { Env, ExecutionContext, D1PreparedStatement, D1Result } from "./types";
import { lookupCaller, pushCallToOdoo, pushCallHistory, searchContacts, syncContacts, syncCallLog, cacheOdooContacts, odooAuth, odooCall, searchContactMessages, upsertMessages, searchQuotations, contactTotals, phoneKey, sqlPhoneKey, findCachedContact, createContactForNumber, renameContact, forgetCalls, forgetContacts, userActivities, activityDone, callLegs } from "./odoo";
import { searchGmailMessages, searchRecentGmailMessages, recentGmailCandidates, getGmailBody, sendGmailMessage, listGoogleContacts, googleAccount, handleGoogleConnect, handleGoogleCallback, handleGoogleDisconnect, calendarEvents } from "./gmail";
import { ariRequest, ariParkedCalls } from "./asterisk";
import { playbackResponse } from "./recording";
import { transcribeCall } from "./transcribe";
import { handleMeetingStart, handleMeetingBlock, handleMeetingFinish, handleMeetings, handleMeeting, handleMeetingAudio } from "./meetings";
import { summarizeCall, keepSummary, callTitle } from "./summarize";
import { serveDashboard } from "./dashboard";
import { handlePushRegister, handlePushStatus, handlePushWake } from "./push";
import { emailVoicemail } from "./vmemail";
import { handleGetVoicemail, handleSetVoicemail, handleCreateGreeting, handleRenameGreeting, handleDeleteGreeting, handleGreetingAudio, handleVoicemailSync, handleVoicemailSynced } from "./voicemail";
import type { Contact, Message } from "./odoo";
import { jotToText } from "./jottext";
import { handleVoiceNote, handleAddCallNote, handleDictate } from "./followup";
import { groupCallLegs } from "./calllegs";
import { type User, sessionUser, handleLogin, handleMe, handleSetupLink, handleSetupRedeem, extensionOwners, extensionUser, syncExtensions, canSee } from "./users";
import { handlePbxHealth, handlePbxStatus, handlePbxSync, handlePbxSynced, pbxAllowed } from "./pbxsync";
import { handlePbxPrompt } from "./ivr";
import { handlePbxSay } from "./ivrsay";
import { handlePbxOwner } from "./owner";
import { handleStaffEmployees, handleStaffLogin, handleStaffLocation } from "./staff";
import { handleMobileCall, handleMobileCallEvent } from "./mobilecall";
import { markReturned, attachOwners, handleMissedAction } from "./missed";
import { checkSpam, markSpam, spamReason, clearSpam } from "./spam";
import { handleReports } from "./reports";
import { handlePresence } from "./presence";
import { handleGetRetention, handleSetRetention, handleCallImportant, runRetention } from "./retention";
import { sendAlert, noteDialAlert } from "./alerts";
import { handleAiEmail } from "./aiemail";
import { isAdmin, adminOnly, audit, auditPlay, clientIp, handleAudit, handlePrivacyExport, handlePrivacyErase, runCompliance } from "./compliance";
import { handleWebCallback, handleWebCallbackConfig, handleWebCallbackStatus, handleWebCallbackEvent } from "./webcallback";
import { noteLimitHit, handleGetCallLimits, handleSetCallLimits } from "./limits";
import { callerBlocked, noteBlockedCall, handleBlockedList, handleBlockNumber, handleUnblockNumber, handleBlockWithheld } from "./blocked";

// Durable Object class must be exported from the entrypoint module.
export { CallState } from "./callstate";

// ── Route handlers ─────────────────────────────────────────────

// Events a signed-in softphone (dashboard / app) may post about its own
// calls. Everything else (recordings, voicemail, queue callbacks, call
// limits) and every trunk event comes from the PBX, which sends
// X-Pbx-Secret (asterisk/pb-event.sh).
const SOFTPHONE_EVENTS = new Set(["ring", "answer", "hangup", "sim", "sim_done"]);

async function handleCallEvent(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await sessionUser(request, env);
  const fromPbx = !session && await pbxAllowed(request, env);
  if (!session && !fromPbx) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.text();
  const params = new URLSearchParams(body);
  const event = params.get("event") ?? "unknown";
  if (!fromPbx && !SOFTPHONE_EVENTS.has(event)) return Response.json({ error: "forbidden" }, { status: 403 });

  // Posted by [pb-emergency] for every 999 / 112 call (compliance.ts).
  if (event === "emergency") {
    const ext = (params.get("ext") ?? "").replace(/\D/g, ""), number = (params.get("number") ?? "").replace(/\D/g, "");
    await audit(env, { name: "PBX", ext }, "call.emergency", number, { caller_id: params.get("cli") ?? "" });
    ctx.waitUntil(sendAlert(env, "call.emergency", "Emergency call " + number + (ext ? " from ext " + ext : ""),
      (ext ? "Extension " + ext : "Someone") + " called " + number + ", showing caller ID +" + (params.get("cli") ?? "").replace(/\D/g, "") + ".", true));
    return Response.json({ action: "emergency" });
  }
  // Posted by [pb-out-limit] for an international or premium-rate number (alerts.ts).
  if (event === "dialalert") {
    ctx.waitUntil(noteDialAlert(env, params));
    return Response.json({ action: "dialalert" });
  }
  // Posted by [pb-out-limit] when it refuses an outgoing call (limits.ts).
  if (event === "limit") {
    await noteLimitHit(env, params);
    return Response.json({ action: "limit" });
  }
  const callId = params.get("callId") ?? crypto.randomUUID();
  const caller = params.get("caller") ?? "unknown";
  const did = params.get("did") ?? "";
  // Server-side (Asterisk AGI) hits never pass direction — those are always
  // inbound DID rings, so default to 'incoming'. The browser softphone
  // passes 'outgoing' for calls it originates itself.
  const direction = params.get("direction") === "outgoing" ? "outgoing" : "incoming";
  // The softphone's own extension (dashboard / app); Asterisk's hits have none.
  // A signed-in softphone's session says which; the field is the fallback.
  const extension = session?.ext || (params.get("ext") ?? "").trim() || null;
  const userId = session?.id || await extensionUser(env, extension);

  const doId = env.CALL_STATE.idFromName("global");
  const stub = env.CALL_STATE.get(doId);

  // A blocked caller (blocked.ts) on the trunk: the PBX rejects the call
  // itself once it has the list; until then, and for its events anyway,
  // nothing is logged, so it never shows in History or reaches Odoo.
  const trunkLeg = !session && direction === "incoming";
  if (trunkLeg && (event === "ring" || event === "hangup") && await callerBlocked(env, caller)) {
    const logged = event === "hangup" && await env.DB.prepare("SELECT 1 AS x FROM call_log WHERE call_id = ?1").bind(callId).first();
    if (!logged) {
      if (event === "ring" && did) await noteBlockedCall(env, caller);
      return Response.json({ action: "blocked" });
    }
  }

  // Posted by [pb-queue-exit] when a caller waiting in a queue presses 2:
  // "call me back". The call stays a missed call, flagged for a callback.
  if (event === "callback") {
    await env.DB.prepare("UPDATE call_log SET callback=1 WHERE call_id=?1").bind(callId).run();
    return Response.json({ action: "callback" });
  }

  if (event === "ring") {
    const partner = await lookupCaller(env, caller);
    await stub.fetch(new Request("https://do/create", {
      method: "POST",
      body: JSON.stringify({ callId, caller, did, partnerId: partner?.id, partnerName: partner?.name }),
    }));
    // Log the call in D1 as soon as it rings (so missed calls are captured too).
    await env.DB.prepare(
      `INSERT INTO call_log (call_id, phone_number, did, direction, state, start_date, partner_id, extension, user_id)
       VALUES (?1, ?2, ?3, ?4, 'calling', ?5, ?6, ?7, ?8)
       ON CONFLICT(call_id) DO UPDATE SET phone_number=excluded.phone_number, did=excluded.did, direction=excluded.direction, partner_id=excluded.partner_id,
         extension=COALESCE(excluded.extension, call_log.extension), user_id=COALESCE(excluded.user_id, call_log.user_id)`
    ).bind(callId, caller, did, direction, Date.now(), partner?.id ?? null, extension, userId).run();
    return Response.json({ action: "ring", caller, partner: partner?.name ?? null });
  }

  if (event === "answer") {
    await stub.fetch(new Request("https://do/update", {
      method: "POST",
      body: JSON.stringify({ callId, status: "answered", answerTime: Date.now() }),
    }));
    await env.DB.prepare("UPDATE call_log SET state='ongoing', answered_at=COALESCE(answered_at, ?2) WHERE call_id=?1").bind(callId, Date.now()).run();
    return Response.json({ action: "answered" });
  }

  // Posted by [voicemail] in extensions.conf as it starts the greeting. The
  // message itself arrives later as an ordinary event=recording.
  if (event === "voicemail") {
    await env.DB.prepare("UPDATE call_log SET voicemail=1 WHERE call_id=?1").bind(callId).run();
    return Response.json({ action: "voicemail" });
  }

  // Posted by Asterisk's MixMonitor once a recording file is closed
  // (see [record-call] in extensions.conf on the VPS).
  if (event === "recording") {
    const file = params.get("file") ?? "";
    if (!/^[A-Za-z0-9_-]+$/.test(file)) return Response.json({ error: "bad file" }, { status: 400 });
    await env.DB.prepare("UPDATE call_log SET recording=?1 WHERE call_id=?2").bind(file, callId).run();
    // Awaited rather than waitUntil: a long call takes longer to transcribe
    // than waitUntil's 30s grace, and Asterisk's curl is happy to wait.
    let transcribed = false;
    try { await transcribeCall(env, callId); transcribed = true; } catch (e) { console.error("transcribeCall failed:", e); }
    if (transcribed) { try { await summarizeCall(env, callId); } catch (e) { console.error("summarizeCall failed:", e); } }
    // A voicemail: email it to whoever the caller was ringing (vmemail.ts).
    await emailVoicemail(env, callId);
    ctx.waitUntil(pushCallToOdoo(env, callId, true).catch((e) => console.error("pushCallToOdoo failed:", e)));
    return Response.json({ action: "recording", file, transcribed });
  }

  // The Android app placed this call over the phone's SIM (SimCallPlugin):
  // log it as an outgoing call with did "SIM". The phone's own dialer has it
  // from then on, so there's no answer/hangup or duration. SIM calls are
  // mostly to the phone's private contacts, so no contact is created and
  // nothing goes to Odoo.
  if (event === "sim") {
    const partner = await lookupCaller(env, caller);
    const now = Date.now();
    await env.DB.prepare(
      `INSERT INTO call_log (call_id, phone_number, did, direction, state, start_date, end_date, partner_id, extension, user_id)
       VALUES (?1, ?2, 'SIM', 'outgoing', 'terminated', ?3, ?3, ?4, ?5, ?6) ON CONFLICT(call_id) DO NOTHING`
    ).bind(callId, caller, now, partner?.id ?? null, extension, userId).run();
    return Response.json({ action: "sim", partner: partner?.name ?? null });
  }

  // The app found that SIM call in the phone's call log: its real start time
  // and talk time (0 = nobody answered).
  if (event === "sim_done") {
    const start = Number(params.get("start") ?? "");
    const duration = Math.max(0, Math.round(Number(params.get("duration") ?? "0")) || 0);
    if (!Number.isFinite(start) || start <= 0) return Response.json({ error: "bad start" }, { status: 400 });
    const res = await env.DB.prepare(
      `UPDATE call_log SET start_date=?1, end_date=?2, state=?3 WHERE call_id=?4 AND did='SIM'`
    ).bind(start, start + duration * 1000, duration > 0 ? "terminated" : "aborted", callId).run();
    return Response.json({ action: "sim_done", updated: res.meta.changes ?? 0 });
  }

  if (event === "hangup") {
    const duration = parseInt(params.get("duration") ?? "0", 10);
    const state = duration > 0 ? "terminated" : (direction === "outgoing" ? "aborted" : "missed");
    await stub.fetch(new Request("https://do/update", {
      method: "POST",
      body: JSON.stringify({ callId, status: "hungup", endTime: Date.now() }),
    }));
    // Voicemail answers the call, so it has a duration, but nobody took it.
    await env.DB.prepare("UPDATE call_log SET state=CASE WHEN voicemail=1 THEN 'missed' ELSE ?1 END, end_date=?2 WHERE call_id=?3")
      .bind(state, Date.now(), callId).run();
    // Likely spam (spam.ts): no contact is made and nothing goes to Odoo.
    let spam = "";
    if (direction === "incoming") {
      try { spam = await checkSpam(env, caller, callId); if (spam) await markSpam(env, caller, spam); } catch (e) { console.error("checkSpam failed:", e); }
    }
    if (spam) return Response.json({ action: "hangup", duration, partner: null, spam });
    // Awaited (not waitUntil) so the dashboard can refresh its lists as soon
    // as this responds and see the new/linked contact's name.
    let partner: Contact | null = null;
    try { partner = await ensureCallContact(env, callId, caller); } catch (e) { console.error("ensureCallContact failed:", e); }
    ctx.waitUntil(pushCallToOdoo(env, callId).catch((e) => console.error("pushCallToOdoo failed:", e)));
    return Response.json({ action: "hangup", duration, partner: partner?.name ?? null });
  }

  return Response.json({ action: "unknown", event });
}

async function handleClick2Call(request: Request, _env: Env): Promise<Response> {
  const body = await request.json() as {
    destination: string; callerId?: string;
  };
  let destination = body.destination;
  const callerId = body.callerId ?? "+447****7226";

  if (!destination) {
    return Response.json({ error: "missing destination" }, { status: 400 });
  }

  // Normalize: 0... → +44...
  if (destination.startsWith("0")) {
    destination = "+44" + destination.slice(1);
  }

  try {
    // Call VPS AMI bridge — uses proper AMI Originate with post-answer routing
    const res = await fetch("http://64.176.184.11.nip.io/click2call-ami", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destination, callerId }),
    });
    const data = await res.json() as { ok: boolean; msg: string };
    console.log(`click2call: AMI bridge -> ${JSON.stringify(data)}`);

    if (data.ok) {
      return Response.json({ ok: true, msg: data.msg || `Calling ${destination} — Linphone will ring when they answer` });
    }
    return Response.json({ error: data.msg || "AMI bridge failed" }, { status: 500 });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}

async function handleAnswer(request: Request, env: Env): Promise<Response> {
  const { channelId } = await request.json() as { channelId: string };
  if (!channelId) return Response.json({ error: "missing channelId" }, { status: 400 });
  try {
    await ariRequest(env, `channels/${channelId}/answer`, "POST");
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}

async function handleHangupCall(request: Request, env: Env): Promise<Response> {
  const { channelId } = await request.json() as { channelId: string };
  if (!channelId) return Response.json({ error: "missing channelId" }, { status: 400 });
  try {
    await ariRequest(env, `channels/${channelId}`, "DELETE");
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}

async function handleCallerLookup(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const number = url.searchParams.get("number") ?? "";
  const [partner, spam] = await Promise.all([lookupCaller(env, number), spamReason(env, number)]);
  return Response.json(partner ? { found: true, name: partner.name, id: partner.id, spam } : { found: false, spam });
}

async function handleActiveCalls(_request: Request, env: Env): Promise<Response> {
  const doId = env.CALL_STATE.idFromName("global");
  const stub = env.CALL_STATE.get(doId);
  return stub.fetch(new Request("https://do/active"));
}

const CALL_HISTORY_SELECT = `SELECT c.id, c.call_id, c.phone_number, c.did, c.direction, c.state,
     COALESCE(c.start_date, c.create_date) AS start_date,
     c.end_date,
     CASE WHEN c.end_date > c.start_date THEN (c.end_date - c.start_date) / 1000 ELSE 0 END AS duration,
     c.partner_id AS partner_id,
     COALESCE(p.name, '') AS partner_name,
     COALESCE(p.email, '') AS partner_email,
     CASE WHEN COALESCE(c.notes_html, '') != '' OR COALESCE(c.jot_svg, '') != '' THEN 1 ELSE 0 END AS has_notes,
     CASE WHEN COALESCE(c.recording, '') != '' THEN 1 ELSE 0 END AS has_recording,
     CASE WHEN c.transcript IS NOT NULL THEN 1 ELSE 0 END AS has_transcript,
     c.voicemail, c.callback, c.extension, c.user_id, c.spam, c.important
   FROM call_log c
   LEFT JOIN contacts p ON p.id = c.partner_id`;

// Fold each call's legs (see calllegs.ts) into one row: notes live on the
// answered leg, so that leg's call_id stays primary and rec_call_id points at
// the leg holding the recording/transcript. Only calls `viewer` may see are
// kept: their own, and the ones nobody answered (users.ts).
type CallRow = Record<string, unknown>;
async function mergeCallLegs(env: Env, rows: CallRow[], viewer: User): Promise<CallRow[]> {
  const owners = await extensionOwners(env);
  const groups = groupCallLegs(rows).map((legs) => ({ legs, call: mergeLegs(legs) }));
  // Whether a missed call was called back is found across everyone's calls,
  // before other people's are dropped.
  markReturned(groups, owners);
  return attachOwners(env, groups.filter((g) => canSee(g.legs, owners, viewer)).map((g) => g.call), viewer);
}
function mergeLegs(legs: CallRow[]): CallRow {
  if (legs.length === 1) return { ...legs[0], leg_ids: [legs[0].id] };
  const trunkLeg = legs.find(l => l.did);
  const answered = legs.find(l => !l.did && (l.state === "terminated" || l.state === "ongoing"));
  const primary = legs.find(l => l.has_notes) ?? answered ?? trunkLeg ?? legs[0];
  const rec = legs.find(l => l.has_recording) ?? legs.find(l => l.has_transcript) ?? primary;
  const out: CallRow = { ...primary };
  out.start_date = Math.min(...legs.map(l => Number(l.start_date) || Infinity));
  out.did = trunkLeg?.did ?? primary.did;
  if (answered) { out.state = answered.state; out.duration = answered.duration; out.end_date = answered.end_date; }
  else if (trunkLeg) { out.state = trunkLeg.state; out.duration = trunkLeg.duration; out.end_date = trunkLeg.end_date; }
  for (const f of ["has_notes", "has_recording", "has_transcript", "voicemail", "callback", "important"]) out[f] = legs.some(l => Number(l[f])) ? 1 : 0;
  for (const f of ["partner_id", "partner_name", "partner_email", "match", "spam"]) out[f] = legs.find(l => l[f])?.[f] ?? primary[f];
  out.rec_call_id = rec.call_id;
  out.leg_ids = legs.map(l => l.id);
  return out;
}

/** POST /spam/ok {number}: "Not spam". The number is never flagged again,
 *  and its flagged calls get their contact and go to Odoo after all. */
async function handleNotSpam(request: Request, env: Env, user: User, ctx: ExecutionContext): Promise<Response> {
  let body: { number?: unknown };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  const number = String(body.number ?? "").trim();
  if (!phoneKey(number)) return Response.json({ error: "number needed" }, { status: 400 });
  const callIds = await clearSpam(env, number, user.name);
  ctx.waitUntil((async () => {
    for (const id of callIds) {
      try { await ensureCallContact(env, id, number); await pushCallToOdoo(env, id); } catch (e) { console.error("not-spam catch-up failed:", e); }
    }
  })());
  return Response.json({ ok: true, calls: callIds.length });
}

// Calls the viewer swiped away (migrations/0019_call_hidden.sql): deleted
// ones always go; archived ones only when `archivedToo` (plain History).
async function dropHidden(env: Env, calls: CallRow[], viewer: User, archivedToo: boolean): Promise<CallRow[]> {
  const r = await env.DB.prepare("SELECT call_log_id, kind FROM call_hidden WHERE user_id = ?1").bind(viewer.id).all<{ call_log_id: number; kind: string }>();
  const hidden = new Map((r.results || []).map(h => [Number(h.call_log_id), h.kind]));
  if (!hidden.size) return calls;
  return calls.filter(c => !(c.leg_ids as unknown[] || [c.id]).some(id => {
    const k = hidden.get(Number(id));
    return k === "deleted" || (k === "archived" && archivedToo);
  }));
}

/** POST /call-history/hide {id, kind: archived|deleted|restore} — id is any
 *  leg's call_log.id. Every leg is marked so the call stays hidden whichever
 *  leg ends up primary. */
async function handleHideCall(request: Request, env: Env, user: User): Promise<Response> {
  let body: { id?: unknown; ids?: unknown; kind?: unknown };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  // Several calls at once when archiving a selection in History.
  const ids = (Array.isArray(body.ids) ? body.ids : [body.id]).map(Number).filter(n => Number.isInteger(n) && n > 0).slice(0, 500);
  const kind = String(body.kind ?? "");
  if (!ids.length || !["archived", "deleted", "restore"].includes(kind)) return Response.json({ error: "id and kind needed" }, { status: 400 });
  const now = Date.now();
  await env.DB.batch(ids.map(id => kind === "restore"
    ? env.DB.prepare("DELETE FROM call_hidden WHERE user_id = ?1 AND call_log_id = ?2").bind(user.id, id)
    : env.DB.prepare(
        `INSERT INTO call_hidden (user_id, call_log_id, kind, at) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(user_id, call_log_id) DO UPDATE SET kind = excluded.kind, at = excluded.at`
      ).bind(user.id, id, kind, now)));
  return Response.json({ ok: true });
}

async function handleCallHistory(request: Request, env: Env, user: User): Promise<Response> {
  const url = new URL(request.url);
  const want = Math.min(parseInt(url.searchParams.get("limit") ?? "50", 10) || 50, 200);
  // Other people's calls are dropped after the query, so read more rows.
  const limit = want * 3;
  const q = (url.searchParams.get("q") ?? "").trim();
  const select = CALL_HISTORY_SELECT;
  let rows: D1Result<Record<string, unknown>>;
  if (q && url.searchParams.get("in") === "transcript") {
    // Transcript search: newest first, each row carrying its first matching line.
    rows = await env.DB.prepare(
      `${select.replace("c.voicemail", "c.voicemail, c.transcript")}
       WHERE c.transcript LIKE ?1
       ORDER BY COALESCE(c.start_date, c.create_date) DESC LIMIT ?2`
    ).bind(`%${q}%`, limit).all<Record<string, unknown>>();
    const needle = q.toLowerCase();
    for (const r of rows.results || []) {
      const lines = String(r.transcript || "").split("\n");
      r.match = lines.find(l => l.toLowerCase().includes(needle)) ?? "";
      delete r.transcript;
    }
  } else if (q) {
    const like = `%${q}%`;
    rows = await env.DB.prepare(
      `${select}
       WHERE c.phone_number LIKE ?1 OR c.did LIKE ?1 OR p.name LIKE ?1
       ORDER BY COALESCE(c.start_date, c.create_date) DESC LIMIT ?2`
    ).bind(like, limit).all<Record<string, unknown>>();
  } else {
    rows = await env.DB.prepare(
      `${select} ORDER BY COALESCE(c.start_date, c.create_date) DESC LIMIT ?1`
    ).bind(limit).all<Record<string, unknown>>();
  }
  const calls = await dropHidden(env, await mergeCallLegs(env, rows.results || [], user), user, !q);
  return Response.json({ calls: calls.slice(0, want) });
}

// ── Naming calls: link call_log rows to contacts by phone number ──
// Numbers are compared on their last 9 digits (phoneKey) after stripping
// the punctuation people type into Odoo ("01283 246490", "+44 (0)1283-…").
/** Point every unnamed call from this number at the contact. */
async function linkCallsToContact(env: Env, key: string, contactId: number): Promise<number> {
  const r = await env.DB.prepare(
    `UPDATE call_log SET partner_id = ?1
     WHERE ${sqlPhoneKey("phone_number")} = ?2
       AND (partner_id IS NULL OR partner_id NOT IN (SELECT id FROM contacts))`
  ).bind(contactId, key).run();
  return Number(r.meta.changes) || 0;
}

/** Claim a phone_lookup slot unless someone claimed it within `ttlMs`. */
async function claimLookup(env: Env, slot: string, ttlMs: number): Promise<boolean> {
  const now = Date.now();
  const r = await env.DB.prepare(
    `INSERT INTO phone_lookup (key, at) VALUES (?1, ?2)
     ON CONFLICT(key) DO UPDATE SET at = excluded.at WHERE phone_lookup.at < ?3`
  ).bind(slot, now, now - ttlMs).run();
  return Number(r.meta.changes) > 0;
}

/** End of call: make sure the number has a contact (creating "dd/mm/yy
 *  number" in Odoo if nobody has it) and the call row points at it. */
async function ensureCallContact(env: Env, callId: string, caller: string): Promise<Contact | null> {
  const key = phoneKey(caller);
  if (!key) return null;
  const row = await env.DB.prepare(
    "SELECT p.id, p.name FROM call_log c JOIN contacts p ON p.id = c.partner_id WHERE c.call_id = ?1"
  ).bind(callId).first<Contact>();
  if (row) return row;
  let contact: Contact | null = await findCachedContact(env, key) ?? await lookupCaller(env, caller);
  if (!contact) {
    if (!(await claimLookup(env, "create:" + key, 60_000))) return null;
    contact = await createContactForNumber(env, caller);
  }
  if (contact) await linkCallsToContact(env, key, contact.id);
  return contact;
}

/** Dashboard load: fill in names for recent history rows that have none —
 *  from the D1 contacts cache first, then Odoo (capped per run, and a number
 *  Odoo didn't know isn't asked about again for a day). */
async function handleResolveHistoryNames(env: Env): Promise<Response> {
  const rows = await env.DB.prepare(
    `SELECT c.phone_number FROM call_log c LEFT JOIN contacts p ON p.id = c.partner_id
     WHERE p.id IS NULL AND c.phone_number IS NOT NULL AND c.phone_number != ''
     GROUP BY c.phone_number ORDER BY MAX(COALESCE(c.start_date, c.create_date)) DESC LIMIT 200`
  ).all<{ phone_number: string }>();
  const numbers = new Map<string, string>();
  for (const r of rows.results || []) {
    const k = phoneKey(r.phone_number);
    if (k && !numbers.has(k)) numbers.set(k, r.phone_number);
  }
  let linked = 0, odooAsked = 0;
  const askOdoo: Array<[string, string]> = [];
  for (const [key, number] of numbers) {
    const cached = await findCachedContact(env, key);
    if (cached) { linked += await linkCallsToContact(env, key, cached.id); continue; }
    if (askOdoo.length < 8) askOdoo.push([key, number]);
  }
  // Each Odoo lookup is two subrequests (auth + search) — keep it bounded.
  for (const [key, number] of askOdoo) {
    if (!(await claimLookup(env, "miss:" + key, 24 * 3600_000))) continue;
    odooAsked++;
    const hit = await lookupCaller(env, number);
    if (hit) {
      linked += await linkCallsToContact(env, key, hit.id);
      await env.DB.prepare("DELETE FROM phone_lookup WHERE key = ?1").bind("miss:" + key).run();
    }
  }
  return Response.json({ ok: true, linked, odooAsked });
}

/** One-off/bulk: every unnamed number in call history gets a contact —
 *  an existing one if the cache or Odoo has it, otherwise a new "dd/mm/yy
 *  number" one dated from that number's first call. Does at most 8 numbers
 *  per request (Odoo subrequest budget); call again while `remaining` > 0. */
async function handleCreateMissingContacts(env: Env): Promise<Response> {
  const rows = await env.DB.prepare(
    `SELECT c.phone_number, MIN(COALESCE(c.start_date, c.create_date)) AS first FROM call_log c
     LEFT JOIN contacts p ON p.id = c.partner_id
     WHERE p.id IS NULL AND c.phone_number IS NOT NULL AND c.phone_number != ''
     GROUP BY c.phone_number ORDER BY first`
  ).all<{ phone_number: string; first: number }>();
  const todo = new Map<string, { number: string; first: number }>();
  for (const r of rows.results || []) {
    const key = phoneKey(r.phone_number);
    // Skip extensions/withheld, and Ofcom's fictional 07700 900xxx range (test calls).
    if (!key || /7700900\d{3}$/.test(r.phone_number.replace(/\D/g, ""))) continue;
    if (!todo.has(key)) todo.set(key, { number: r.phone_number, first: r.first });
  }
  let created = 0, linked = 0, processed = 0;
  const failed: string[] = [];
  for (const [key, { number, first }] of todo) {
    if (processed >= 8) break;
    processed++;
    let contact: Contact | null = await findCachedContact(env, key) ?? await lookupCaller(env, number);
    if (!contact && await claimLookup(env, "create:" + key, 60_000)) {
      contact = await createContactForNumber(env, number, first || Date.now());
      if (contact) created++;
    }
    if (contact) linked += await linkCallsToContact(env, key, contact.id);
    else failed.push(number);
  }
  return Response.json({ ok: true, created, linked, failed, remaining: Math.max(0, todo.size - processed) });
}

async function handleRenameContact(request: Request, env: Env, id: number): Promise<Response> {
  let body: { name?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  const name = (body.name ?? "").trim();
  if (!name) return Response.json({ error: "name required" }, { status: 400 });
  const ok = await renameContact(env, id, name);
  return ok ? Response.json({ ok: true, id, name }) : Response.json({ error: "Odoo update failed" }, { status: 502 });
}

// A call's notes, recording and transcript are its owner's (or everyone's
// when nobody answered it).
async function mayOpenCall(env: Env, user: User, callId: string): Promise<boolean> {
  if (!callId) return false;
  const legs = await callLegs(env, callId);
  return !legs.length || canSee(legs as unknown as CallRow[], await extensionOwners(env), user);
}
const notYours = () => Response.json({ error: "not your call" }, { status: 403 });

// Combined call-notes editor + jot sketch (HTML / SVG / Excalidraw JSON),
// keyed by call_id. Saved on demand from the dashboard, and loaded when a
// call-history item is reopened so the notes + sketch can be edited further.

async function handleGetCallNotes(request: Request, env: Env, user: User): Promise<Response> {
  const url = new URL(request.url);
  const callId = url.searchParams.get("call_id") ?? "";
  if (!callId) return Response.json({ error: "missing call_id" }, { status: 400 });
  if (!(await mayOpenCall(env, user, callId))) return notYours();
  const row = await env.DB.prepare(
    "SELECT call_id, notes_html, jot_svg, jot_json FROM call_log WHERE call_id = ?1"
  ).bind(callId).first<Record<string, unknown>>();
  if (!row) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({ notes: row });
}

async function handleSaveCallNotes(request: Request, env: Env, ctx: ExecutionContext, user: User): Promise<Response> {
  let body: { call_id?: string; notes_html?: string; jot_svg?: string; jot_json?: string; seen_summary?: boolean };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  const callId = (body.call_id ?? "").trim();
  if (!callId) return Response.json({ error: "missing call_id" }, { status: 400 });
  if (!(await mayOpenCall(env, user, callId))) return notYours();
  const notes = await keepSummary(env, callId, body.notes_html ?? "", !!body.seen_summary);
  const result = await env.DB.prepare(
    `UPDATE call_log SET notes_html=?1, jot_svg=?2, jot_json=?3, write_date=?4 WHERE call_id=?5`
  ).bind(notes, body.jot_svg ?? "", body.jot_json ?? "", Date.now(), callId).run();
  if (!result.meta.changes) return Response.json({ error: "call not found" }, { status: 404 });
  ctx.waitUntil(pushCallToOdoo(env, callId).catch((e) => console.error("pushCallToOdoo failed:", e)));
  return Response.json({ ok: true });
}

// Call recording audio, streamed from Asterisk's stored recordings via ARI.
async function handleGetRecording(request: Request, env: Env, user: User): Promise<Response> {
  const callId = new URL(request.url).searchParams.get("call_id") ?? "";
  if (!(await mayOpenCall(env, user, callId))) return notYours();
  const row = await env.DB.prepare("SELECT recording FROM call_log WHERE call_id = ?1")
    .bind(callId).first<{ recording: string | null }>();
  if (!row?.recording) return Response.json({ error: "no recording" }, { status: 404 });
  await auditPlay(env, user, clientIp(request), callId, row.recording.endsWith("-vm") ? "voicemail" : "call");
  return playbackResponse(env, row.recording);
}

async function handleGetTranscript(request: Request, env: Env, user: User): Promise<Response> {
  const callId = new URL(request.url).searchParams.get("call_id") ?? "";
  if (!(await mayOpenCall(env, user, callId))) return notYours();
  const row = await env.DB.prepare("SELECT transcript FROM call_log WHERE call_id = ?1")
    .bind(callId).first<{ transcript: string | null }>();
  if (!row) return Response.json({ error: "call not found" }, { status: 404 });
  return Response.json({ transcript: row.transcript });
}

// (Re)run Whisper on a call's recording, e.g. one recorded before
// transcription existed or whose automatic run failed.
async function handleTranscribe(request: Request, env: Env, ctx: ExecutionContext, user: User): Promise<Response> {
  const callId = new URL(request.url).searchParams.get("call_id") ?? "";
  if (!(await mayOpenCall(env, user, callId))) return notYours();
  try {
    const transcript = await transcribeCall(env, callId);
    try { await summarizeCall(env, callId); } catch (e) { console.error("summarizeCall failed:", e); }
    ctx.waitUntil(pushCallToOdoo(env, callId).catch((e) => console.error("pushCallToOdoo failed:", e)));
    return Response.json({ transcript });
  } catch (e) {
    return Response.json({ error: String((e as Error).message || e) }, { status: 502 });
  }
}

// AI summary of a transcribed call into its notes; ?force=1 replaces an
// existing one.
async function handleSummarize(request: Request, env: Env, ctx: ExecutionContext, user: User): Promise<Response> {
  const url = new URL(request.url);
  const callId = url.searchParams.get("call_id") ?? "";
  if (!(await mayOpenCall(env, user, callId))) return notYours();
  try {
    const summary = await summarizeCall(env, callId, url.searchParams.get("force") === "1");
    if (summary) ctx.waitUntil(pushCallToOdoo(env, callId).catch((e) => console.error("pushCallToOdoo failed:", e)));
    return Response.json({ summary });
  } catch (e) {
    return Response.json({ error: String((e as Error).message || e) }, { status: 502 });
  }
}

// Calls waiting in the parking lot, for the softphones' "Parked" strip.
async function handleParked(env: Env): Promise<Response> {
  try { return Response.json({ parked: await ariParkedCalls(env) }); }
  catch (e) { return Response.json({ error: String((e as Error).message || e), parked: [] }, { status: 502 }); }
}

// ── Contact messages (Odoo mail.message + Gmail) ──────────────

async function handleMessages(request: Request, env: Env, user: User): Promise<Response> {
  const url = new URL(request.url);
  const contactId = parseInt(url.searchParams.get("contact") ?? "0", 10);
  if (!contactId) return Response.json({ error: "missing contact id" }, { status: 400 });
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "50", 10) || 50, 100);

  const contact = await env.DB.prepare("SELECT id, name, email FROM contacts WHERE id = ?1")
    .bind(contactId).first<{ id: number; name: string; email: string }>();
  if (!contact) return Response.json({ error: "contact not found" }, { status: 404 });

  // Download + cache Odoo messages (best-effort).
  let odooOk = false;
  try {
    await searchContactMessages(env, contactId, limit);
    odooOk = true;
  } catch (e) {
    console.error("Odoo message sync failed:", e);
  }

  // Download + cache Gmail messages (best-effort).
  let gmailOk = false;
  const email = (contact.email || "").trim();
  if (email) {
    try {
      const g = await searchGmailMessages(env, user.id, email, limit);
      await upsertMessages(env, g.map(m => ({ ...m, contact_id: contactId, user_id: user.id })));
      gmailOk = true;
    } catch (e) {
      console.error("Gmail message sync failed:", e);
    }
  }

  // Return merged messages from D1 (cache), newest first.
  const rows = await env.DB.prepare(
    `SELECT id, odoo_id, gmail_id, contact_id, subject, body, email_from, author_id, message_type, direction, source, date
     FROM messages WHERE contact_id = ?1 AND (source != 'gmail' OR user_id = ?3)
     ORDER BY COALESCE(date, 0) DESC LIMIT ?2`
  ).bind(contactId, limit * 2, user.id).all<Record<string, unknown>>();

  return Response.json({
    contact: { id: contact.id, name: contact.name, email: contact.email },
    odooOk,
    gmailOk,
    messages: rows.results || [],
  });
}

// Recent Gmail messages across all senders (last N days) — for the Messages
// tab when no contact is selected.
async function handleRecentMessages(request: Request, env: Env, user: User): Promise<Response> {
  const url = new URL(request.url);
  const days = Math.max(1, Math.min(parseInt(url.searchParams.get("days") ?? "7", 10) || 7, 30));
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "50", 10) || 50, 100);

  const q = (url.searchParams.get("q") ?? "").slice(0, 200).trim();
  let gmailOk = false;
  let messages: Message[] = [];
  try {
    // A search looks through all mail; the plain list is only mail from
    // known contacts, or labelled Mail Vault (gmail.ts recentGmailCandidates).
    messages = q ? await searchRecentGmailMessages(env, user.id, days, limit, q) : await recentFromContacts(env, user.id, days, limit);
    gmailOk = true;
  } catch (e) {
    console.error("Recent Gmail sync failed:", e);
  }
  return Response.json({ days, gmailOk, messages, filtered: !q });
}

async function recentFromContacts(env: Env, userId: number, days: number, limit: number): Promise<Message[]> {
  const all = await recentGmailCandidates(env, userId, days);
  const senders = [...new Set(all.filter(m => !m.vault && m.direction !== "outgoing" && m.from_address).map(m => m.from_address))];
  const known = new Set<string>();
  // D1 allows 100 bound values per statement.
  for (let i = 0; i < senders.length; i += 90) {
    const chunk = senders.slice(i, i + 90);
    const { results } = await env.DB.prepare(
      `SELECT DISTINCT lower(trim(email)) AS e FROM contacts WHERE lower(trim(email)) IN (${chunk.map((_, n) => `?${n + 1}`).join(",")})`
    ).bind(...chunk).all<{ e: string }>();
    for (const r of results ?? []) known.add(r.e);
  }
  return all.filter(m => m.vault || (m.direction !== "outgoing" && known.has(m.from_address)))
    .slice(0, limit)
    .map(({ vault: _v, from_address: _f, ...m }) => m);
}

async function handleQuotations(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const contactId = parseInt(url.searchParams.get("contact") ?? "0", 10);
  if (!contactId) return Response.json({ error: "missing contact id" }, { status: 400 });
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "100", 10) || 100, 100);
  try {
    const quotations = await searchQuotations(env, contactId, limit);
    return Response.json({ quotations });
  } catch (e) {
    console.error("Odoo quotations failed:", e);
    return Response.json({ error: "Could not load sales from Odoo" }, { status: 502 });
  }
}

// ── Activities: Odoo activities + Google Calendar appointments ─

async function handleActivities(env: Env, user: User): Promise<Response> {
  const [acts, cal] = await Promise.allSettled([userActivities(env, user.id), calendarEvents(env, user.id)]);
  const why = (r: PromiseRejectedResult) => String((r.reason as Error)?.message || r.reason);
  if (acts.status === "rejected" && cal.status === "rejected") return Response.json({ error: why(acts) }, { status: 502 });
  return Response.json({
    activities: acts.status === "fulfilled" ? acts.value : [],
    activitiesError: acts.status === "rejected" ? why(acts) : undefined,
    events: cal.status === "fulfilled" ? cal.value : [],
    calendarError: cal.status === "rejected" ? why(cal) : undefined,
  });
}

async function handleActivityDone(request: Request, env: Env, user: User, id: number): Promise<Response> {
  const body = await request.json().catch(() => ({})) as { feedback?: string };
  const ok = await activityDone(env, user.id, id, body.feedback || "");
  return Response.json({ ok }, { status: ok ? 200 : 502 });
}

// ── Message detail + send ─────────────────────────────────────

async function handleMessageDetail(request: Request, env: Env, user: User): Promise<Response> {
  const url = new URL(request.url);
  const id = parseInt(url.searchParams.get("id") ?? "0", 10);
  const gmailId = url.searchParams.get("gmail_id") ?? "";

  // Live recent Gmail message (no D1 row yet) — return its full decoded body.
  if (!id && gmailId) {
    const { text, html } = await getGmailBody(env, user.id, gmailId);
    if (!text && !html) return Response.json({ error: "body unavailable" }, { status: 404 });
    return Response.json({ message: { gmail_id: gmailId, source: "gmail", body: text, body_html: html } });
  }
  if (!id) return Response.json({ error: "missing id" }, { status: 400 });

  const row = await env.DB.prepare("SELECT * FROM messages WHERE id = ?1")
    .bind(id).first<Record<string, unknown>>();
  if (!row || (row.source === "gmail" && row.user_id !== user.id)) return Response.json({ error: "not found" }, { status: 404 });
  // Gmail messages only store a snippet — pull the full decoded body on demand.
  if (row.source === "gmail" && row.gmail_id) {
    const { text, html } = await getGmailBody(env, user.id, String(row.gmail_id));
    if (text) row.body = text;
    row.body_html = html;
  }
  return Response.json({ message: row });
}

async function handleSendMessage(request: Request, env: Env, user: User): Promise<Response> {
  let body: { to?: string; subject?: string; body?: string; html?: string; replyToGmailId?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  if (!body.to || !String(body.to).trim()) return Response.json({ error: "missing recipient" }, { status: 400 });
  const res = await sendGmailMessage(env, user.id, {
    to: String(body.to).trim(),
    subject: body.subject ?? "",
    body: body.body ?? "",
    html: body.html,
    replyToGmailId: body.replyToGmailId,
  });
  return Response.json(res, { status: res.ok ? 200 : 502 });
}

// ── Phase 1: Contacts ──────────────────────────────────────────

async function handleContacts(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "50", 10) || 50, 200);
  const contacts = await searchContacts(env, q, limit);
  return Response.json({ contacts });
}

// D1-cache-only contact lookup (fast type-ahead; no Odoo round-trip).
// SQL that turns a contact name into T9 digits per word, words separated by
// spaces ("John Smith" → "5646 76484"); punctuation becomes a word break.
const T9_GROUPS: [string, string][] = [["abc", "2"], ["def", "3"], ["ghi", "4"], ["jkl", "5"], ["mno", "6"], ["pqrs", "7"], ["tuv", "8"], ["wxyz", "9"]];
const T9_NAME_SQL = (() => {
  let e = "lower(COALESCE(name, ''))";
  for (const ch of "-.,&/()'_@") e = `replace(${e}, '${ch === "'" ? "''" : ch}', ' ')`;
  for (const [letters, d] of T9_GROUPS) for (const ch of letters) e = `replace(${e}, '${ch}', '${d}')`;
  return e;
})();
const DIGITS_SQL = (col: string) => {
  let e = `COALESCE(${col}, '')`;
  for (const ch of " +-()./") e = `replace(${e}, '${ch}', '')`;
  return e;
};
async function handleContactsCache(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "50", 10) || 50, 200);
  const select = "SELECT id, name, company_type, is_company, phone, mobile, email, website, vat, function, city, active FROM contacts";
  let rows: D1Result<Record<string, unknown>>;
  if (/^[0-9]+$/.test(q)) {
    // Keypad search: T9 on the start of any word of the name ("564" → JOHn,
    // "7648" → SMITh, "5647648" → JOHN SMITh), or the digits anywhere in a
    // number with its spaces/punctuation stripped (a leading 0 also as 44).
    const intl = q.startsWith("0") ? `44${q.slice(1)}` : q;
    rows = await env.DB.prepare(
      `${select} WHERE ' ' || ${T9_NAME_SQL} LIKE ?1 OR ${DIGITS_SQL("phone")} LIKE ?2 OR ${DIGITS_SQL("mobile")} LIKE ?2 OR ${DIGITS_SQL("phone")} LIKE ?3 OR ${DIGITS_SQL("mobile")} LIKE ?3 ORDER BY name LIMIT ?4`
    ).bind(`% ${q}%`, `%${q}%`, `%${intl}%`, limit).all<Record<string, unknown>>();
  } else if (q) {
    const like = `%${q}%`;
    rows = await env.DB.prepare(
      `${select} WHERE name LIKE ?1 OR phone LIKE ?1 OR mobile LIKE ?1 OR email LIKE ?1 ORDER BY name LIMIT ?2`
    ).bind(like, limit).all<Record<string, unknown>>();
  } else {
    rows = await env.DB.prepare(
      `${select} WHERE name != '' AND active = 1 ORDER BY name LIMIT ?1`
    ).bind(limit).all<Record<string, unknown>>();
  }
  return Response.json({ contacts: rows.results || [] });
}

// Google (Gmail) contacts, for the dashboard's Contacts → Gmail tab. The
// list is small enough to send whole; the page filters it.
async function handleGoogleContacts(env: Env, user: User): Promise<Response> {
  try { return Response.json({ contacts: await listGoogleContacts(env, user.id) }); }
  catch (e) { return Response.json({ error: String((e as Error).message || e) }, { status: 502 }); }
}

// Every dialable contact, slim, for the dialpad's client-side T9 search.
async function handleContactsT9(env: Env): Promise<Response> {
  const rows = await env.DB.prepare(
    "SELECT id, name, phone, mobile, email, is_company FROM contacts WHERE active = 1 AND (COALESCE(phone, '') != '' OR COALESCE(mobile, '') != '') ORDER BY name"
  ).all<Record<string, unknown>>();
  return Response.json({ contacts: rows.results || [] });
}

// Bulk sync Odoo → D1 (contacts + last N call-log records).
async function handleSync(env: Env): Promise<Response> {
  try {
    const contacts = await syncContacts(env);
    const callLog = await syncCallLog(env, 100);
    return Response.json({ ok: true, contacts, callLog });
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 500 });
  }
}

// The Odoo addon posts here after contacts are created or edited there, so
// the D1 cache (T9 dialpad, History names) is current without waiting for
// the daily full sync: { contacts: [res.partner read…] }. API token only.
async function handleOdooContacts(request: Request, env: Env, user: User): Promise<Response> {
  if (!user.service) return Response.json({ error: "forbidden" }, { status: 403 });
  let body: { contacts?: unknown };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  if (!Array.isArray(body.contacts)) return Response.json({ error: "contacts must be a list" }, { status: 400 });
  return Response.json({ ok: true, contacts: await cacheOdooContacts(env, body.contacts) });
}

// The Odoo addon posts here after calls or contacts are deleted there, so
// the worker's copies go too: { calls: [bridge_call_id…], contacts: [res.partner id…] }.
// Only the addon (API token) may: this deletes call history for everyone.
async function handleOdooDeleted(request: Request, env: Env, user: User): Promise<Response> {
  if (!user.service) return Response.json({ error: "forbidden" }, { status: 403 });
  let body: { calls?: unknown; contacts?: unknown };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  const calls = Array.isArray(body.calls) ? body.calls.map(String) : [];
  const contacts = Array.isArray(body.contacts) ? body.contacts.map(Number) : [];
  return Response.json({ ok: true, calls: await forgetCalls(env, calls), contacts: await forgetContacts(env, contacts) });
}

// Backfill: push logged calls that aren't in Odoo's voip.call yet, a batch
// at a time (recordings make each one a few MB). Call again until remaining=0.
// ?call_id=… (re)pushes just that call.
async function handlePushCalls(request: Request, env: Env): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const callId = params.get("call_id");
  if (callId) {
    // recording=0: just the call and its notes (a big recording can take
    // the request past the Worker's limits, and it's already in Odoo).
    try { return Response.json({ odoo_id: await pushCallToOdoo(env, callId, params.get("recording") !== "0") }); }
    catch (e) { return Response.json({ error: String((e as Error).message || e) }, { status: 502 }); }
  }
  const limit = Math.min(parseInt(params.get("limit") ?? "10", 10) || 10, 50);
  return Response.json(await pushCallHistory(env, limit));
}

// A user's settings: their own over the shared defaults (the global
// `settings` rows from before there were users).
async function handleGetSettings(env: Env, user: User): Promise<Response> {
  const [shared, own] = await Promise.all([
    env.DB.prepare("SELECT key, value FROM settings").all<{ key: string; value: string }>(),
    env.DB.prepare("SELECT key, value FROM user_settings WHERE user_id = ?1").bind(user.id).all<{ key: string; value: string }>(),
  ]);
  const settings: Record<string, string> = {};
  for (const r of shared.results || []) settings[r.key] = r.value;
  for (const r of own.results || []) settings[r.key] = r.value;
  return Response.json({ settings });
}

// Upsert app settings (JSON body of key → value).
async function handleSetSettings(request: Request, env: Env, user: User): Promise<Response> {
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  const statements: D1PreparedStatement[] = [];
  for (const [k, v] of Object.entries(body)) {
    if (typeof v !== "string" && typeof v !== "number" && typeof v !== "boolean") continue;
    statements.push(env.DB.prepare(
      "INSERT INTO user_settings (user_id, key, value, updated_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(user_id, key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at"
    ).bind(user.id, k, String(v), Date.now()));
  }
  if (statements.length) await env.DB.batch(statements);
  return Response.json({ ok: true, count: statements.length });
}

function digitsOf(s: string): string {
  return (s || "").replace(/\D/g, "");
}

const CONTACT_DETAIL_FIELDS = ["id", "name", "company_type", "is_company", "phone", "mobile", "email", "website", "vat", "function", "street", "street2", "zip", "city", "state_id", "country_id", "active"];

/** Odoo's many2one comes back as [id, label]; empty fields as false. */
function m2oLabel(v: unknown): string {
  return Array.isArray(v) ? String(v[1] ?? "") : "";
}

/** Fresh contact (with full address) from Odoo, or null if unavailable. */
async function fetchOdooContact(env: Env, id: number): Promise<Record<string, unknown> | null> {
  const uid = await odooAuth(env);
  if (!uid) return null;
  const result = await odooCall(env, uid, "res.partner", "search_read",
    [[["id", "=", id]]],
    { fields: CONTACT_DETAIL_FIELDS, limit: 1 }) as { parsed: Array<Record<string, unknown>> };
  const p = (result.parsed || [])[0];
  if (!p) return null;
  const contact: Record<string, unknown> = {};
  for (const f of CONTACT_DETAIL_FIELDS) contact[f] = p[f] === false ? "" : p[f];
  contact.state = m2oLabel(p.state_id);
  contact.country = m2oLabel(p.country_id);
  delete contact.state_id;
  delete contact.country_id;
  return contact;
}

/** ?cached=1 answers from D1 alone (fast: no address beyond city, no
 *  totals); otherwise the contact comes from Odoo along with its totals. */
async function handleContactDetail(env: Env, id: number, cachedOnly: boolean, user: User): Promise<Response> {
  const [odooContact, totals] = cachedOnly
    ? [null, null]
    : await Promise.all([fetchOdooContact(env, id), contactTotals(env, id)]);
  // Fall back to D1 cache (no address beyond city).
  const contact = odooContact ?? await env.DB.prepare(
    "SELECT id, name, company_type, is_company, phone, mobile, email, website, vat, function, city, active FROM contacts WHERE id = ?1"
  ).bind(id).first<Record<string, unknown>>();
  if (!contact) return Response.json({ error: "not found" }, { status: 404 });

  // Calls linked to this contact, plus any from its numbers (last 7 digits)
  // that were never linked — same row shape as /call-history.
  const keys = [contact.phone, contact.mobile]
    .map(p => digitsOf(String(p || "")).slice(-7))
    .filter(d => d.length >= 7);
  const where = ["c.partner_id = ?1", ...keys.map((_, i) => `c.phone_number LIKE ?${i + 2}`)].join(" OR ");
  const calls = await env.DB.prepare(
    `${CALL_HISTORY_SELECT} WHERE ${where} ORDER BY COALESCE(c.start_date, c.create_date) DESC LIMIT 100`
  ).bind(id, ...keys.map(k => `%${k}%`)).all<Record<string, unknown>>();

  return Response.json({ contact, totals, calls: await dropHidden(env, await mergeCallLegs(env, calls.results || [], user), user, false) });
}

// Handwritten Jot page (PNG/JPEG data: URL) → plain text.
async function handleJotToText(request: Request, env: Env): Promise<Response> {
  let body: { image?: string };
  try { body = await request.json(); } catch { return Response.json({ error: "invalid JSON" }, { status: 400 }); }
  const image = body.image ?? "";
  if (!/^data:image\/(png|jpeg);base64,/.test(image)) return Response.json({ error: "image must be a PNG/JPEG data URL" }, { status: 400 });
  if (image.length > 4_000_000) return Response.json({ error: "image too large" }, { status: 413 });
  try {
    return Response.json({ text: await jotToText(env, image) });
  } catch (e) {
    console.error("Jot to text failed:", e);
    return Response.json({ error: String(e) }, { status: 502 });
  }
}

// ── Android App Links ──────────────────────────────────────────
// Lets the app open voip.ihpltd.co.uk links (the intent filter in
// AndroidManifest.xml). The fingerprint is the release signing key's; see
// docs/android.md.
const ANDROID_ASSET_LINKS = [{
  relation: ["delegate_permission/common.handle_all_urls"],
  target: {
    namespace: "android_app",
    package_name: "info.systecgroup.voipbridge",
    sha256_cert_fingerprints: ["E9:D6:3F:AF:5D:EB:43:7D:CD:A8:AD:23:A1:3F:44:7C:A7:3B:F8:27:9A:8D:78:80:23:B6:DF:E3:4D:7C:36:34"],
  },
}];

// ── CORS ───────────────────────────────────────────────────────

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

// ── Main router ────────────────────────────────────────────────

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    // Open routes: the page itself, signing in, and what Asterisk, the
    // website widget and the Android app post without a session (Asterisk
    // can't sign in). Everything else needs a signed-in user (users.ts).
    let response: Response;
    const m = request.method, p = url.pathname;
    if (m === "POST" && p === "/auth/login") response = await handleLogin(request, env);
    else if (m === "POST" && p === "/auth/setup") response = await handleSetupRedeem(request, env);
    else if (m === "GET" && p === "/auth/me") response = await handleMe(request, env);
    else if (m === "GET" && p === "/google/callback") response = await handleGoogleCallback(request, env);
    else if (m === "POST" && p === "/call-event") response = await handleCallEvent(request, env, ctx);
    else if (request.method === "GET" && url.pathname === "/web-callback/config") response = handleWebCallbackConfig();
    else if (request.method === "GET" && url.pathname === "/web-callback/status") response = await handleWebCallbackStatus(request, env);
    else if (request.method === "POST" && url.pathname === "/web-callback") response = await handleWebCallback(request, env, ctx);
    else if (m === "POST" && p === "/mobile-call/event") response = await handleMobileCallEvent(request, env, ctx);
    else if (request.method === "POST" && url.pathname === "/web-callback/event") response = await handleWebCallbackEvent(request, env, ctx);
    else if (request.method === "GET" && url.pathname === "/staff/employees") response = await handleStaffEmployees(env);
    else if (request.method === "POST" && url.pathname === "/staff/login") response = await handleStaffLogin(request, env);
    else if (request.method === "POST" && url.pathname === "/staff/location") response = await handleStaffLocation(request, env);
    else if (request.method === "POST" && url.pathname === "/push/register") response = await handlePushRegister(request, env);
    else if ((request.method === "POST" || request.method === "GET") && url.pathname === "/push/wake") response = await handlePushWake(request, env);
    else if (request.method === "GET" && url.pathname === "/caller-lookup") response = await handleCallerLookup(request, env);
    // The PBX pulls its extensions (pbxsync.ts). These hold SIP passwords:
    // the PBX secret only, never a signed-in user.
    else if (m === "GET" && p === "/pbx/sync") response = await pbxAllowed(request, env) ? await handlePbxSync(env, request) : Response.json({ error: "forbidden" }, { status: 403 });
    else if (m === "POST" && p === "/pbx/synced") response = await pbxAllowed(request, env) ? await handlePbxSynced(request, env) : Response.json({ error: "forbidden" }, { status: 403 });
    else if (m === "GET" && p === "/pbx/owner") response = await pbxAllowed(request, env) ? await handlePbxOwner(request, env) : Response.json({ error: "forbidden" }, { status: 403 });
    else if (m === "POST" && p === "/pbx/say") response = await pbxAllowed(request, env) ? await handlePbxSay(request, env) : Response.json({ error: "forbidden" }, { status: 403 });
    else if (m === "GET" && p.startsWith("/pbx/prompt/")) response = await pbxAllowed(request, env) ? await handlePbxPrompt(env, p.slice(12)) : Response.json({ error: "forbidden" }, { status: 403 });
    else if (request.method === "GET" && url.pathname === "/voicemail/sync") response = await handleVoicemailSync(env);
    else if (request.method === "POST" && url.pathname === "/voicemail/synced") response = await handleVoicemailSynced(request, env);
    else if (request.method === "GET" && /^\/greetings\/\d+\/audio$/.test(url.pathname)) response = await handleGreetingAudio(env, parseInt(url.pathname.split("/")[2], 10));
    else if (url.pathname === "/") response = Response.redirect(new URL("/dashboard", url).toString(), 302);
    else if (url.pathname === "/.well-known/assetlinks.json") response = Response.json(ANDROID_ASSET_LINKS);
    else if (url.pathname === "/dashboard") response = serveDashboard();
    else {
      const user = await sessionUser(request, env);
      if (!user) response = Response.json({ error: "sign in first" }, { status: 401 });
      else if (m === "GET" && p === "/google/connect") response = await handleGoogleConnect(request, env, user.id);
      else if (m === "POST" && p === "/google/disconnect") response = await handleGoogleDisconnect(env, user.id);
      else if (m === "GET" && p === "/google/status") response = Response.json({ account: await googleAccount(env, user.id) });
      else if (m === "POST" && p === "/onboard/link") response = await handleSetupLink(request, env, user);
      else if (m === "POST" && p === "/extensions/sync") response = Response.json({ extensions: await syncExtensions(env) });
      else if (m === "GET" && p === "/pbx/status") response = await handlePbxStatus(env);
      else if (m === "GET" && p === "/pbx/health") response = await handlePbxHealth(env);
      else if (m === "POST" && p === "/meeting/start") response = await handleMeetingStart(request, env, user);
      else if (m === "POST" && p === "/meeting/block") response = await handleMeetingBlock(request, env, user);
      else if (m === "POST" && p === "/meeting/finish") response = await handleMeetingFinish(request, env, user);
      else if (m === "GET" && p === "/meetings") response = await handleMeetings(request, env, user);
      else if (m === "GET" && p === "/meeting") response = await handleMeeting(request, env, user);
      else if (m === "GET" && p === "/meeting/audio") response = await handleMeetingAudio(request, env, user, ctx);
      else if (request.method === "POST" && url.pathname === "/click2call") response = await handleClick2Call(request, env);
      else if (request.method === "POST" && url.pathname === "/answer") response = await handleAnswer(request, env);
      else if (request.method === "POST" && url.pathname === "/hangup-call") response = await handleHangupCall(request, env);
      else if (request.method === "POST" && url.pathname === "/sync") response = await handleSync(env);
      else if (m === "POST" && p === "/odoo/contacts") response = await handleOdooContacts(request, env, user);
      else if (m === "POST" && p === "/odoo/deleted") response = await handleOdooDeleted(request, env, user);
      else if (request.method === "POST" && url.pathname === "/odoo/push-calls") response = await handlePushCalls(request, env);
      else if (request.method === "GET" && url.pathname === "/push/status") response = await handlePushStatus(env);
      else if (m === "GET" && p === "/call-limits") response = await handleGetCallLimits(env);
      else if (m === "POST" && p === "/call-limits") {
        const body = await request.clone().text();
        response = await isAdmin(env, user) ? await handleSetCallLimits(request, env, ctx) : adminOnly();
        if (response.ok) ctx.waitUntil(audit(env, { user, ip: clientIp(request) }, "limits.set", "", body));
      }
      else if (m === "GET" && p === "/blocked") response = await handleBlockedList(env);
      else if (m === "POST" && p === "/blocked") {
        const body = await request.clone().json().catch(() => ({})) as { number?: unknown };
        response = await handleBlockNumber(request, env, ctx, user);
        if (response.ok) ctx.waitUntil(audit(env, { user, ip: clientIp(request) }, "block.add", String(body.number ?? "")));
      }
      else if (m === "POST" && p === "/blocked/withheld") {
        const body = await request.clone().text();
        response = await handleBlockWithheld(request, env, ctx);
        if (response.ok) ctx.waitUntil(audit(env, { user, ip: clientIp(request) }, "block.withheld", "", body));
      }
      else if (m === "DELETE" && /^\/blocked\/\d+$/.test(p)) {
        response = await handleUnblockNumber(env, ctx, p.split("/")[2]);
        if (response.ok) ctx.waitUntil(audit(env, { user, ip: clientIp(request) }, "block.remove", p.split("/")[2]));
      }
      else if (m === "GET" && p === "/admin") response = Response.json({ admin: await isAdmin(env, user) });
      else if (m === "GET" && p === "/audit") response = await isAdmin(env, user) ? await handleAudit(request, env) : adminOnly();
      else if (m === "GET" && p === "/privacy/export") response = await isAdmin(env, user) ? await handlePrivacyExport(request, env, user) : adminOnly();
      else if (m === "POST" && p === "/privacy/erase") {
        response = await isAdmin(env, user) ? await handlePrivacyErase(request, env, user) : adminOnly();
        if (response.ok) ctx.waitUntil(runCompliance(env).catch((e) => console.error("erase run failed:", e)));
      }
      else if (request.method === "GET" && url.pathname === "/settings") response = await handleGetSettings(env, user);
      else if (request.method === "POST" && url.pathname === "/settings") response = await handleSetSettings(request, env, user);
      else if (request.method === "GET" && url.pathname === "/active-calls") response = await handleActiveCalls(request, env);
      else if (request.method === "GET" && url.pathname === "/call-history") response = await handleCallHistory(request, env, user);
      else if (m === "POST" && p === "/call-history/hide") response = await handleHideCall(request, env, user);
      else if (m === "GET" && p === "/reports") response = await handleReports(request, env, user);
      else if (m === "POST" && p === "/spam/ok") response = await handleNotSpam(request, env, user, ctx);
      else if (m === "POST" && p === "/call-history/missed") response = await handleMissedAction(request, env, user);
      else if (m === "POST" && p === "/mobile-call") response = await handleMobileCall(request, env, user);
      else if (request.method === "POST" && url.pathname === "/call-history/resolve-names") response = await handleResolveHistoryNames(env);
      else if (request.method === "POST" && url.pathname === "/call-history/create-missing-contacts") response = await handleCreateMissingContacts(env);
      else if (request.method === "GET" && url.pathname === "/call-notes") response = await handleGetCallNotes(request, env, user);
      else if (m === "GET" && p === "/call-title") {
        const id = url.searchParams.get("call_id") ?? "";
        response = await mayOpenCall(env, user, id) ? Response.json({ title: await callTitle(env, id) }) : notYours();
      }
      else if (request.method === "POST" && url.pathname === "/call-notes") response = await handleSaveCallNotes(request, env, ctx, user);
      else if (m === "POST" && p === "/call-notes/voice") response = await mayOpenCall(env, user, url.searchParams.get("call_id") ?? "") ? await handleVoiceNote(request, env) : notYours();
      else if (m === "POST" && p === "/dictate") response = await handleDictate(request, env);
      else if (m === "POST" && p === "/call-notes/add") {
        const body = await request.clone().json().catch(() => ({})) as { call_id?: string };
        response = await mayOpenCall(env, user, String(body.call_id ?? "")) ? await handleAddCallNote(request, env, ctx, user) : notYours();
      }
      else if (request.method === "GET" && url.pathname === "/recording") response = await handleGetRecording(request, env, user);
      else if (request.method === "POST" && url.pathname === "/jot-to-text") response = await handleJotToText(request, env);
      else if (request.method === "GET" && url.pathname === "/transcript") response = await handleGetTranscript(request, env, user);
      else if (request.method === "POST" && url.pathname === "/transcribe") response = await handleTranscribe(request, env, ctx, user);
      else if (request.method === "GET" && url.pathname === "/parked") response = await handleParked(env);
      else if (m === "GET" && p === "/presence") response = await handlePresence(env);
      else if (m === "GET" && p === "/retention") response = await handleGetRetention(env);
      else if (m === "POST" && p === "/retention") response = await isAdmin(env, user) ? await handleSetRetention(request, env, user) : adminOnly();
      else if (m === "POST" && p === "/retention/run") response = await isAdmin(env, user) ? Response.json({ ok: true, done: await runRetention(env) }) : adminOnly();
      else if (m === "POST" && p === "/call-important") response = await handleCallImportant(request, env, ctx, user, (id) => mayOpenCall(env, user, id));
      else if (request.method === "POST" && url.pathname === "/summarize") response = await handleSummarize(request, env, ctx, user);
      else if (request.method === "GET" && url.pathname === "/voicemail") response = await handleGetVoicemail(env, user.id);
      else if (request.method === "POST" && url.pathname === "/voicemail") response = await handleSetVoicemail(request, env, user.id);
      else if (request.method === "POST" && url.pathname === "/greetings") response = await handleCreateGreeting(request, env, user.id);
      else if (request.method === "POST" && /^\/greetings\/\d+$/.test(url.pathname)) response = await handleRenameGreeting(request, env, parseInt(url.pathname.split("/")[2], 10), user.id);
      else if (request.method === "DELETE" && /^\/greetings\/\d+$/.test(url.pathname)) response = await handleDeleteGreeting(env, parseInt(url.pathname.split("/")[2], 10), user.id);
      else if (request.method === "GET" && url.pathname === "/activities") response = await handleActivities(env, user);
      else if (request.method === "POST" && /^\/activities\/\d+\/done$/.test(url.pathname)) response = await handleActivityDone(request, env, user, parseInt(url.pathname.split("/")[2], 10));
      else if (request.method === "GET" && url.pathname === "/quotations") response = await handleQuotations(request, env);
      else if (request.method === "GET" && url.pathname === "/messages") response = await handleMessages(request, env, user);
      else if (request.method === "GET" && url.pathname === "/messages/recent") response = await handleRecentMessages(request, env, user);
      else if (request.method === "GET" && url.pathname === "/message") response = await handleMessageDetail(request, env, user);
      else if (request.method === "POST" && url.pathname === "/send-message") response = await handleSendMessage(request, env, user);
      else if (m === "POST" && p === "/ai/email") response = await handleAiEmail(request, env);
      else if (request.method === "GET" && url.pathname === "/contacts") response = await handleContacts(request, env);
      else if (request.method === "GET" && url.pathname === "/contacts/t9") response = await handleContactsT9(env);
      else if (request.method === "GET" && url.pathname === "/contacts/google") response = await handleGoogleContacts(env, user);
      else if (request.method === "GET" && url.pathname === "/contacts/cache") response = await handleContactsCache(request, env);
      else if (request.method === "GET" && /^\/contacts\/\d+$/.test(url.pathname)) response = await handleContactDetail(env, parseInt(url.pathname.split("/")[2], 10), url.searchParams.get("cached") === "1", user);
      else if (request.method === "POST" && /^\/contacts\/\d+$/.test(url.pathname)) response = await handleRenameContact(request, env, parseInt(url.pathname.split("/")[2], 10));
      else response = new Response("Not found", { status: 404 });
    }

    // Add CORS headers
    const headers = new Headers(response.headers);
    const ch = corsHeaders();
    for (const [k, v] of Object.entries(ch)) headers.set(k, v);
    return new Response(response.body, { status: response.status, headers });
  },

  // Cron triggers (wrangler.toml [triggers]): hourly call retention
  // (retention.ts) and compliance; daily full Odoo → D1 contact sync.
  async scheduled(event: { cron: string }, env: Env, ctx: ExecutionContext): Promise<void> {
    if (event.cron === "41 3 * * *") {
      ctx.waitUntil(syncContacts(env)
        .then((r) => console.log("daily contact sync:", JSON.stringify(r)))
        .catch((e) => console.error("daily contact sync failed:", e)));
      return;
    }
    ctx.waitUntil(runRetention(env).catch((e) => console.error("retention failed:", e))
      .then(() => runCompliance(env)).catch((e) => console.error("compliance run failed:", e)));
  },
};
