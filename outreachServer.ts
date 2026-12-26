/**
 * Server-side email outreach for campaigns run from the Founder's Dashboard (Aaro).
 *
 * A campaign launched through the integration API is marked options.managedBy = "founders".
 * From then on its sending runs here, on the server, without anyone having AarPex open:
 *   - launchCampaign: Draft -> Active, after the founder approved the launch in the Dashboard;
 *   - runDueCampaigns: sends the due step of each managed Active campaign, in bounded batches,
 *     skipping anyone who has replied, already received the step, or already failed it once.
 * The browser never sends a managed campaign (CRMContext skips it) and cannot overwrite its
 * sending state (database trigger guard_managed_campaigns, migration 0038).
 *
 * Mail goes out through the campaign's own mailbox, exactly as the app sends it: SMTP with the
 * stored password, or a Microsoft sign-in token.
 */
import nodemailer from "nodemailer";
import { ImapFlow } from "imapflow";
import { mailOAuthForMailbox } from "./mailOAuth";

export const MANAGED_BY = "founders";
export const DEFAULT_MAX_SENDS = 40;
const LOCK_MS = 3 * 60 * 1000;
const REPLY_CHECK_EVERY_MS = 30 * 60 * 1000;
const EMAIL_RE = /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]{2,}$/;

export class OutreachErr extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export function cleanAddress(v: any): string {
  const s = String(v ?? "").trim().replace(/^mailto:/i, "").split("?")[0].replace(/^<|>$/g, "").trim().toLowerCase();
  return EMAIL_RE.test(s) ? s : "";
}

export function isManaged(c: any): boolean {
  return (c?.options && typeof c.options === "object" ? c.options.managedBy : null) === MANAGED_BY;
}

// ---- dates ---------------------------------------------------------------------
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
}
export function skipWeekend(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  const w = d.getUTCDay();
  if (w === 6) d.setUTCDate(d.getUTCDate() + 2);
  else if (w === 0) d.setUTCDate(d.getUTCDate() + 1);
  return isoDay(d);
}

export function mergeTags(template: string, v: { firstName: string; company: string; jobTitle: string }): string {
  return (template || "")
    .replace(/\{\{\s*firstName\s*\}\}/gi, v.firstName || "there")
    .replace(/\{\{\s*company\s*\}\}/gi, v.company || "your company")
    .replace(/\{\{\s*jobTitle\s*\}\}/gi, v.jobTitle || "your role");
}

// Step dates from a start day: step 1 on the start day, each later step its delay after the one before.
export function scheduleSteps(steps: any[], startDay: string, frequencyDays: number, weekends: boolean): any[] {
  const sorted = [...steps].sort((a, b) => a.stepNumber - b.stepNumber);
  let day = weekends ? startDay : skipWeekend(startDay);
  return sorted.map((s, i) => {
    if (i > 0) {
      day = addDays(day, Number(s.delayDays) || frequencyDays || 3);
      if (!weekends) day = skipWeekend(day);
    }
    return { ...s, status: "Scheduled", scheduledDate: day, sentDate: null, deliveryResults: [] };
  });
}

// The step to send now: the first not-yet-finished step, if it is due and every earlier one is finished.
export function dueStep(c: any, today: string): any | null {
  const ordered = [...(Array.isArray(c.steps) ? c.steps : [])].sort((a, b) => a.stepNumber - b.stepNumber);
  const next = ordered.find((s) => s.status !== "Sent" && s.status !== "Failed");
  if (!next || next.status !== "Scheduled" || !next.scheduledDate || next.scheduledDate > today) return null;
  return next;
}

// Who is still owed this step: unique valid addresses in the audience that have not replied, not been
// delivered this step, and not failed it already (a failed address is retried only when someone asks).
export function pendingFor(c: any, step: any, leads: { id: string; email?: string | null }[]): any[] {
  const audience = new Set<string>(c.audience_ids || []);
  const replied = new Set<string>(c.replied_audience_ids || []);
  const done = new Set<string>((step.deliveryResults || []).map((r: any) => cleanAddress(r.email)));
  const repliedEmails = new Set(leads.filter((l) => replied.has(l.id)).map((l) => cleanAddress(l.email)));
  const seen = new Set<string>();
  const out: any[] = [];
  for (const l of leads) {
    if (!audience.has(l.id) || replied.has(l.id)) continue;
    const e = cleanAddress(l.email);
    if (!e || done.has(e) || repliedEmails.has(e) || seen.has(e)) continue;
    seen.add(e);
    out.push(l);
  }
  return out;
}

// After a step is finished: later steps keep their spacing from the day it went out.
export function finishStep(c: any, step: any, today: string): { steps: any[]; status: string } {
  const sorted = [...c.steps].sort((a: any, b: any) => a.stepNumber - b.stepNumber);
  const weekends = !c.options?.skipWeekends;
  const delivered = (step.deliveryResults || []).some((r: any) => r.success);
  let day = today;
  const steps = sorted.map((s: any) => {
    if (s.id === step.id) return { ...s, ...step, status: delivered ? "Sent" : "Failed", sentDate: today };
    if (s.stepNumber > step.stepNumber && s.status === "Scheduled") {
      day = addDays(day, Number(s.delayDays) || c.frequency_days || 3);
      if (!weekends) day = skipWeekend(day);
      return { ...s, scheduledDate: day };
    }
    return s;
  });
  const finished = steps.every((s: any) => s.status === "Sent" || s.status === "Failed");
  return { steps, status: finished ? "Completed" : c.status };
}

// ---- mailboxes -----------------------------------------------------------------
export function mailboxesFromRow(raw: any): any[] {
  const base = { smtpHost: "smtp.hostinger.com", smtpPort: 465, imapHost: "imap.hostinger.com", imapPort: 993, imapEncryption: "SSL" };
  let list: any[] = [];
  if (Array.isArray(raw)) list = raw.map((m: any, i: number) => ({ ...base, ...(m || {}), id: m?.id || `mbx_legacy_${i}` }));
  else if (raw && typeof raw === "object" && Object.keys(raw).length) list = [{ ...base, ...raw, id: (raw as any).id || "mbx_legacy_0" }];
  if (list.length && !list.some((m) => m.isDefault)) list[0] = { ...list[0], isDefault: true };
  return list;
}
export function pickMailbox(list: any[], id?: string | null): any | undefined {
  if (id) {
    const m = list.find((x) => x.id === id);
    if (m) return m;
  }
  return list.find((x) => x.isDefault) || list[0];
}
export function mailboxReady(m: any): boolean {
  if (!m) return false;
  return m.authType === "microsoft" ? m.status === "connected" : !!String(m.password || "").trim();
}
// What the Dashboard may see about mailboxes: never a password or token.
export function mailboxPub(m: any) {
  return { id: m.id, label: m.label || m.email || "Mailbox", email: m.email || "", sign_in: m.authType === "microsoft" ? "microsoft" : "password", ready: mailboxReady(m), is_default: !!m.isDefault };
}

async function loadMailboxes(db: () => any, tenantId: string) {
  const { data } = await db().from("tenants").select("name, company_name, webmail_config").eq("id", tenantId).maybeSingle();
  return { list: mailboxesFromRow(data?.webmail_config), tenantName: data?.company_name || data?.name || "" };
}

export interface MailDeps {
  send?: (mailbox: any, msg: { to: string; subject: string; text: string; fromName: string }) => Promise<{ success: boolean; error?: string }>;
  replies?: (mailbox: any, addresses: string[], since: Date) => Promise<Set<string> | null>;
}

export function realMail(getSupabase: () => any, tenantId: string): Required<MailDeps> {
  const auth = async (m: any) => (m.authType === "microsoft" ? await mailOAuthForMailbox(getSupabase, tenantId, m.id) : null);
  return {
    async send(m, msg) {
      try {
        const oauth = await auth(m);
        const port = Number(m.smtpPort) || 465;
        const sender = oauth ? oauth.email : String(m.email || "").trim();
        const t = nodemailer.createTransport({
          host: String(m.smtpHost || "smtp.hostinger.com").trim(), port, secure: port === 465, requireTLS: port !== 465,
          auth: oauth ? ({ type: "OAuth2", user: oauth.email, accessToken: oauth.accessToken } as any) : { user: sender, pass: String(m.password || "").trim() },
          tls: { rejectUnauthorized: true }, connectionTimeout: 12000,
        });
        const info: any = await t.sendMail({
          from: msg.fromName ? `"${msg.fromName.replace(/"/g, "")}" <${sender}>` : sender,
          to: msg.to, subject: msg.subject, text: msg.text,
          html: `<div style="font-family: sans-serif; white-space: pre-wrap; color: #1e293b; font-size: 14px; line-height: 1.6;">${escapeHtml(msg.text)}</div>`,
        });
        if (!(info.accepted || []).length) return { success: false, error: "The mail server rejected the recipient." };
        return { success: true };
      } catch (e: any) {
        return { success: false, error: String(e?.message || "Send failed.").slice(0, 300) };
      }
    },
    async replies(m, addresses, since) {
      if (!addresses.length) return new Set();
      let client: ImapFlow | null = null;
      try {
        const oauth = await auth(m);
        if (!oauth && !String(m.password || "").trim()) return null;
        client = new ImapFlow({
          host: String(m.imapHost || "imap.hostinger.com").trim(), port: Number(m.imapPort) || 993,
          secure: String(m.imapEncryption || "SSL").toUpperCase() !== "STARTTLS",
          auth: oauth ? { user: oauth.email, accessToken: oauth.accessToken } : { user: String(m.email || "").trim(), pass: String(m.password).trim() },
          logger: false, tls: { rejectUnauthorized: true },
        });
        await client.connect();
        const lock = await client.getMailboxLock("INBOX");
        const found = new Set<string>();
        try {
          for (const a of addresses) {
            try {
              const uids = await client.search({ from: a, since }, { uid: true });
              if (uids && (uids as any).length) found.add(a);
            } catch { /* one address failing does not stop the rest */ }
          }
        } finally {
          lock.release();
        }
        return found;
      } catch {
        return null;
      } finally {
        try { await client?.logout(); } catch { /* ignore */ }
      }
    },
  };
}

function escapeHtml(s: string) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function loadAudience(db: () => any, tenantId: string, ids: string[]) {
  const out: any[] = [];
  for (let i = 0; i < ids.length; i += 500) {
    const { data } = await db().from("leads").select("id, email, name, company, job_title").eq("tenant_id", tenantId).in("id", ids.slice(i, i + 500));
    out.push(...(data || []));
  }
  return out;
}

// ---- launch --------------------------------------------------------------------
export async function launchCampaign(db: () => any, tenantId: string, id: string, input: { start_date?: string; approval_ref?: string; confirm?: boolean }, now = new Date()) {
  if (input?.confirm !== true) throw new OutreachErr(400, "confirmation_required", 'Launching sends email to real people. Send { "confirm": true } with the approval reference.');
  const ref = String(input?.approval_ref || "").trim();
  if (!ref || ref.length > 120) throw new OutreachErr(400, "approval_required", "approval_ref (the founder's approval id in the Dashboard) is required.");
  const { data: c } = await db().from("email_campaigns").select("*").eq("tenant_id", tenantId).eq("id", id).maybeSingle();
  if (!c) throw new OutreachErr(404, "not_found", "Campaign not found.");
  if (c.status !== "Draft") throw new OutreachErr(409, "invalid_state", `Only a Draft campaign can be launched (this one is ${c.status}).`);
  if (!(c.audience_ids || []).length) throw new OutreachErr(409, "empty_audience", "The campaign has no recipients.");
  if (!Array.isArray(c.steps) || !c.steps.length) throw new OutreachErr(409, "no_steps", "The campaign has no emails.");
  const { list } = await loadMailboxes(db, tenantId);
  const mailbox = pickMailbox(list, c.mailbox_id);
  if (!mailboxReady(mailbox)) throw new OutreachErr(409, "mailbox_not_ready", "The campaign's mailbox is not connected in AarPex (Settings, Webmail).");
  const today = isoDay(now);
  let start = input.start_date ? String(input.start_date).slice(0, 10) : today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) throw new OutreachErr(400, "invalid_request", "start_date must be YYYY-MM-DD.");
  if (start < today) start = today;
  const options = { ...(c.options && typeof c.options === "object" ? c.options : {}), managedBy: MANAGED_BY, sendOnLogin: false, launchApprovalRef: ref, launchedAt: now.toISOString() };
  const steps = scheduleSteps(c.steps, start, c.frequency_days, !options.skipWeekends);
  const { data, error } = await db().from("email_campaigns")
    .update({ status: "Active", steps, start_date: start, mailbox_id: mailbox.id, options, updated_at: now.toISOString() })
    .eq("tenant_id", tenantId).eq("id", id).eq("status", "Draft").select("*").maybeSingle();
  if (error || !data) throw new OutreachErr(409, "invalid_state", "The campaign changed while launching. Load it again.");
  return data;
}

// ---- runner --------------------------------------------------------------------
export interface RunSummary { campaigns: number; sent: number; failed: number; skipped_replied: number; finished_steps: number; details: any[] }

export async function runDueCampaigns(db: () => any, tenantId: string, opts: { maxSends?: number; now?: Date; mail: Required<MailDeps>; emit?: (event: string, data: any) => Promise<void> | void }): Promise<RunSummary> {
  const now = opts.now || new Date();
  const today = isoDay(now);
  let budget = Math.max(1, Math.min(200, Math.floor(opts.maxSends || DEFAULT_MAX_SENDS)));
  const summary: RunSummary = { campaigns: 0, sent: 0, failed: 0, skipped_replied: 0, finished_steps: 0, details: [] };
  const { data: rows } = await db().from("email_campaigns").select("*").eq("tenant_id", tenantId).eq("status", "Active");
  const managed = (rows || []).filter(isManaged);
  if (!managed.length) return summary;
  const { list, tenantName } = await loadMailboxes(db, tenantId);

  for (const row of managed) {
    if (budget <= 0) break;
    const step = dueStep(row, today);
    if (!step) continue;
    // One runner per campaign at a time (cron and a manual run can overlap).
    const until = new Date(now.getTime() + LOCK_MS).toISOString();
    const { data: locked } = await db().from("email_campaigns").update({ run_lock_until: until })
      .eq("tenant_id", tenantId).eq("id", row.id).or(`run_lock_until.is.null,run_lock_until.lt.${now.toISOString()}`).select("*").maybeSingle();
    if (!locked) continue;
    const c = locked;
    const detail: any = { campaign_id: c.id, name: c.name, step_number: step.stepNumber, sent: 0, failed: 0 };
    try {
      const mailbox = pickMailbox(list, c.mailbox_id);
      if (!mailboxReady(mailbox)) { detail.error = "mailbox_not_ready"; summary.details.push(detail); continue; }
      const leads = await loadAudience(db, tenantId, c.audience_ids || []);
      // Before a follow-up, take out anyone who has written back.
      let replied: string[] = c.replied_audience_ids || [];
      const lastCheck = c.last_reply_check_at ? new Date(c.last_reply_check_at).getTime() : 0;
      let replyUpdate: any = {};
      if (step.stepNumber > 1 && now.getTime() - lastCheck > REPLY_CHECK_EVERY_MS) {
        const byEmail = new Map<string, string>();
        for (const l of leads) { const e = cleanAddress(l.email); if (e && !replied.includes(l.id)) byEmail.set(e, l.id); }
        const since = new Date(c.options?.launchedAt || c.created_at || now.getTime() - 30 * 86400000);
        const found = await opts.mail.replies(mailbox, [...byEmail.keys()], since);
        if (found) {
          const added = [...found].map((e) => byEmail.get(e)).filter(Boolean) as string[];
          replied = Array.from(new Set([...replied, ...added]));
          summary.skipped_replied += added.length;
          replyUpdate = { replied_audience_ids: replied, last_reply_check_at: now.toISOString() };
        }
      }
      const current = { ...c, replied_audience_ids: replied };
      const todo = pendingFor(current, step, leads).slice(0, budget);
      const results: any[] = [];
      for (const l of todo) {
        const v = { firstName: String(l.name || "").split(" ")[0] || "there", company: l.company || "your company", jobTitle: l.job_title || "your role" };
        const to = cleanAddress(l.email);
        const r = await opts.mail.send(mailbox, { to, subject: mergeTags(step.subject, v), text: mergeTags(step.body, v), fromName: mailbox.displayName || tenantName });
        results.push({ recipientId: l.id, email: to, success: r.success, error: r.success ? undefined : r.error, sentAt: now.toISOString() });
        budget -= 1;
      }
      detail.sent = results.filter((r) => r.success).length;
      detail.failed = results.length - detail.sent;
      summary.sent += detail.sent;
      summary.failed += detail.failed;
      const merged = { ...step, deliveryResults: [...(step.deliveryResults || []), ...results] };
      const remaining = pendingFor(current, merged, leads).length;
      let update: any = { ...replyUpdate, updated_at: now.toISOString(), run_lock_until: null };
      if (remaining === 0) {
        const fin = finishStep(current, merged, today);
        update = { ...update, steps: fin.steps, status: fin.status };
        detail.step_finished = true;
        summary.finished_steps += 1;
        if (fin.status === "Completed") detail.campaign_completed = true;
      } else {
        update.steps = c.steps.map((s: any) => (s.id === step.id ? merged : s));
        detail.remaining = remaining;
      }
      await db().from("email_campaigns").update(update).eq("tenant_id", tenantId).eq("id", c.id);
      summary.campaigns += 1;
      summary.details.push(detail);
      if (results.length || detail.step_finished) await opts.emit?.("aarpex.campaign.step_progress", detail);
    } catch (e: any) {
      detail.error = String(e?.message || "run_failed").slice(0, 200);
      summary.details.push(detail);
      await db().from("email_campaigns").update({ run_lock_until: null }).eq("tenant_id", tenantId).eq("id", c.id);
    }
  }
  return summary;
}
