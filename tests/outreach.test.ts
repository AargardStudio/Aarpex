import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  scheduleSteps, dueStep, pendingFor, finishStep, mergeTags, skipWeekend, mailboxesFromRow, pickMailbox, mailboxReady, mailboxPub,
  launchCampaign, runDueCampaigns, MANAGED_BY,
} from "../outreachServer";

// v2.22: server-side outreach for campaigns run from the Founder's Dashboard.
function fakeDb(seed: Record<string, any[]>) {
  const tables: Record<string, any[]> = JSON.parse(JSON.stringify(seed));
  const db = () => ({
    from(table: string) {
      const rows = (tables[table] ||= []);
      const f: Array<(r: any) => boolean> = [];
      let mode = "select"; let patch: any = null;
      const run = () => {
        const hit = rows.filter((r) => f.every((fn) => fn(r)));
        if (mode === "update") hit.forEach((r) => Object.assign(r, JSON.parse(JSON.stringify(patch))));
        return JSON.parse(JSON.stringify(hit));
      };
      const q: any = {
        select() { return q; },
        eq(c: string, v: any) { f.push((r) => r[c] === v); return q; },
        in(c: string, v: any[]) { f.push((r) => v.includes(r[c])); return q; },
        or(expr: string) {
          const [isNull, lt] = expr.split(",");
          const col = isNull.split(".")[0]; const iso = lt.split(".lt.")[1];
          f.push((r) => r[col] == null || String(r[col]) < iso);
          return q;
        },
        update(p: any) { mode = "update"; patch = p; return q; },
        async maybeSingle() { const l = run(); return { data: l[0] || null, error: null }; },
        then(ok: any, bad: any) { return Promise.resolve({ data: run(), error: null }).then(ok, bad); },
      };
      return q;
    },
  });
  return { db, tables };
}

const T = "tenant-1";
const MAILBOX = { id: "mbx1", email: "sales@example.test", password: "x", smtpHost: "smtp.example.test", isDefault: true, label: "Sales" };
const steps = [
  { id: "s1", stepNumber: 1, delayDays: 0, subject: "Hi {{firstName}}", body: "About {{company}}", status: "Draft" },
  { id: "s2", stepNumber: 2, delayDays: 3, subject: "Following up", body: "Any thoughts, {{firstName}}?", status: "Draft" },
];
const leads = [
  { id: "l1", tenant_id: T, email: "ana@one.test", name: "Ana Diaz", company: "One" },
  { id: "l2", tenant_id: T, email: "ben@two.test", name: "Ben", company: "Two" },
  { id: "l3", tenant_id: T, email: "ANA@one.test ", name: "Ana again", company: "One" },
  { id: "l4", tenant_id: T, email: "not-an-email", name: "Bad", company: "" },
  { id: "x1", tenant_id: "other", email: "x@other.test", name: "Other", company: "" },
];
function seed(campaign: any = {}) {
  return {
    tenants: [{ id: T, name: "Acme", company_name: "Acme Ltd", webmail_config: [MAILBOX] }],
    leads,
    email_campaigns: [{ id: "c1", tenant_id: T, name: "Spring", status: "Draft", audience_ids: ["l1", "l2", "l3", "l4"], frequency_days: 3, steps, options: {}, replied_audience_ids: [], created_at: "2026-12-01T00:00:00Z", ...campaign }],
  };
}
function mail(opts: { fail?: string[]; replied?: string[] } = {}) {
  const sent: any[] = [];
  return {
    sent,
    deps: {
      send: async (_m: any, msg: any) => { sent.push(msg); return opts.fail?.includes(msg.to) ? { success: false, error: "550 rejected" } : { success: true }; },
      replies: async (_m: any, addresses: string[]) => new Set(addresses.filter((a) => opts.replied?.includes(a))),
    },
  };
}
const NOW = new Date("2026-12-28T09:00:00Z"); // a Monday

test("helpers: tags, weekends, scheduling, due step", () => {
  assert.equal(mergeTags("Hi {{ firstName }} at {{company}}", { firstName: "", company: "Acme", jobTitle: "" }), "Hi there at Acme");
  assert.equal(skipWeekend("2027-01-02"), "2027-01-04");
  const s = scheduleSteps(steps, "2026-12-28", 3, true);
  assert.deepEqual(s.map((x) => [x.status, x.scheduledDate]), [["Scheduled", "2026-12-28"], ["Scheduled", "2026-12-31"]]);
  assert.equal(dueStep({ steps: s }, "2026-12-28")?.id, "s1");
  assert.equal(dueStep({ steps: s }, "2026-12-27"), null);
  assert.equal(dueStep({ steps: [{ ...s[0], status: "Sent" }, s[1]] }, "2026-12-30"), null);
  assert.equal(dueStep({ steps: [{ ...s[0], status: "Sent" }, s[1]] }, "2026-12-31")?.id, "s2");
});

test("pending: unique valid addresses, not replied, not already tried this step", () => {
  const c = { audience_ids: ["l1", "l2", "l3", "l4"], replied_audience_ids: ["l2"] };
  assert.deepEqual(pendingFor(c, { deliveryResults: [] }, leads).map((l) => l.id), ["l1"]);
  assert.deepEqual(pendingFor({ ...c, replied_audience_ids: [] }, { deliveryResults: [{ email: "ben@two.test", success: false }] }, leads).map((l) => l.id), ["l1"]);
  // a replied address also stops its duplicate lead
  assert.deepEqual(pendingFor({ ...c, replied_audience_ids: ["l1"] }, { deliveryResults: [] }, leads).map((l) => l.id), ["l2"]);
});

test("mailboxes: legacy shapes, ready, and nothing secret goes to the Dashboard", () => {
  const list = mailboxesFromRow({ email: "a@b.test", password: "p" });
  assert.equal(list[0].id, "mbx_legacy_0");
  assert.equal(pickMailbox(list, "nope")?.id, "mbx_legacy_0");
  assert.equal(mailboxReady({ authType: "microsoft", status: "connected" }), true);
  assert.equal(mailboxReady({ password: "" }), false);
  const pub = mailboxPub({ ...MAILBOX, authType: undefined });
  assert.equal("password" in pub, false);
  assert.equal(pub.ready, true);
});

test("launch: needs confirm and an approval reference, only from Draft, marks it managed", async () => {
  const { db, tables } = fakeDb(seed());
  await assert.rejects(launchCampaign(db, T, "c1", { approval_ref: "ap1" } as any, NOW), /confirm/);
  await assert.rejects(launchCampaign(db, T, "c1", { confirm: true }, NOW), /approval_ref/);
  await assert.rejects(launchCampaign(db, "other", "c1", { confirm: true, approval_ref: "ap1" }, NOW), /not found/);
  const c = await launchCampaign(db, T, "c1", { confirm: true, approval_ref: "ap1", start_date: "2026-12-01" }, NOW);
  assert.equal(c.status, "Active");
  assert.equal(c.options.managedBy, MANAGED_BY);
  assert.equal(c.options.sendOnLogin, false);
  assert.equal(c.start_date, "2026-12-28"); // a past start day becomes today
  assert.equal(c.mailbox_id, "mbx1");
  assert.equal(tables.email_campaigns[0].steps[0].status, "Scheduled");
  await assert.rejects(launchCampaign(db, T, "c1", { confirm: true, approval_ref: "ap1" }, NOW), /Only a Draft/);
});

test("launch refuses without a connected mailbox or recipients", async () => {
  const a = fakeDb({ ...seed(), tenants: [{ id: T, webmail_config: [{ ...MAILBOX, password: "" }] }] });
  await assert.rejects(launchCampaign(a.db, T, "c1", { confirm: true, approval_ref: "ap1" }, NOW), /mailbox/);
  const b = fakeDb(seed({ audience_ids: [] }));
  await assert.rejects(launchCampaign(b.db, T, "c1", { confirm: true, approval_ref: "ap1" }, NOW), /no recipients/);
});

test("runner: sends the due step within the budget, then finishes it and spaces the next", async () => {
  const { db, tables } = fakeDb(seed());
  await launchCampaign(db, T, "c1", { confirm: true, approval_ref: "ap1" }, NOW);
  const m = mail({ fail: ["ben@two.test"] });
  const first = await runDueCampaigns(db, T, { maxSends: 1, now: NOW, mail: m.deps });
  assert.equal(first.sent, 1);
  assert.equal(m.sent[0].to, "ana@one.test");
  assert.equal(m.sent[0].subject, "Hi Ana");
  assert.equal(m.sent[0].fromName, "Acme Ltd");
  let c = tables.email_campaigns[0];
  assert.equal(c.steps.find((s: any) => s.id === "s1").status, "Scheduled"); // one address still owed
  assert.equal(c.run_lock_until, null);
  const second = await runDueCampaigns(db, T, { now: NOW, mail: m.deps });
  assert.equal(second.failed, 1);
  assert.equal(m.sent.length, 2); // no one emailed twice, the bad address skipped, the duplicate merged
  c = tables.email_campaigns[0];
  const s1 = c.steps.find((s: any) => s.id === "s1");
  assert.equal(s1.status, "Sent");
  assert.equal(c.steps.find((s: any) => s.id === "s2").scheduledDate, "2026-12-31");
  const third = await runDueCampaigns(db, T, { now: NOW, mail: m.deps });
  assert.equal(third.sent + third.failed, 0);
});

test("runner: a follow-up skips people who replied and completes the campaign", async () => {
  const { db, tables } = fakeDb(seed());
  await launchCampaign(db, T, "c1", { confirm: true, approval_ref: "ap1" }, NOW);
  const m = mail({ replied: ["ben@two.test"] });
  await runDueCampaigns(db, T, { now: NOW, mail: m.deps });
  const later = new Date("2026-12-31T09:00:00Z");
  const out = await runDueCampaigns(db, T, { now: later, mail: m.deps });
  assert.equal(out.skipped_replied, 1);
  assert.deepEqual(m.sent.slice(2).map((x) => x.to), ["ana@one.test"]);
  assert.equal(m.sent[2].text, "Any thoughts, Ana?");
  const c = tables.email_campaigns[0];
  assert.equal(c.status, "Completed");
  assert.deepEqual(c.replied_audience_ids, ["l2"]);
});

test("runner: only managed Active campaigns of this tenant, and a held lock is respected", async () => {
  const { db, tables } = fakeDb(seed({ status: "Active", steps: scheduleSteps(steps, "2026-12-28", 3, true) }));
  const m = mail();
  assert.equal((await runDueCampaigns(db, T, { now: NOW, mail: m.deps })).sent, 0); // not managed: the browser owns it
  tables.email_campaigns[0].options = { managedBy: MANAGED_BY };
  tables.email_campaigns[0].run_lock_until = "2026-12-28T09:02:00Z";
  assert.equal((await runDueCampaigns(db, T, { now: NOW, mail: m.deps })).sent, 0);
  assert.equal((await runDueCampaigns(db, "other", { now: new Date("2026-12-28T10:00:00Z"), mail: m.deps })).sent, 0);
  assert.equal((await runDueCampaigns(db, T, { now: new Date("2026-12-28T10:00:00Z"), mail: m.deps })).sent, 2);
});

test("wiring: launch and send only for the Dashboard key; browser never sends a managed campaign; trigger guard", () => {
  const ext = readFileSync(new URL("../connectExt.ts", import.meta.url), "utf8");
  assert.match(ext, /guard\("campaigns:launch"\)/);
  assert.match(ext, /guard\("campaigns:send"\)/);
  const connect = readFileSync(new URL("../connectApi.ts", import.meta.url), "utf8");
  assert.doesNotMatch(connect, /campaigns:launch|campaigns:send/);
  const integ = readFileSync(new URL("../integrationApi.ts", import.meta.url), "utf8");
  assert.match(integ, /"campaigns:launch", "campaigns:send"/);
  assert.match(integ, /connections\/webhook/);
  const ctx = readFileSync(new URL("../src/context/CRMContext.tsx", import.meta.url), "utf8");
  assert.match(ctx, /managedBy === "founders"\) \{\s*return \{ ok: false/);
  assert.match(ctx, /managedBy !== "founders"\);/);
  const sql = readFileSync(new URL("../supabase/migrations/0038_server_managed_campaigns.sql", import.meta.url), "utf8");
  assert.match(sql, /coalesce\(auth\.role\(\), ''\) <> 'service_role'/);
  assert.match(sql, /new\.steps := old\.steps/);
  assert.doesNotMatch(sql, /drop trigger/i);
});
