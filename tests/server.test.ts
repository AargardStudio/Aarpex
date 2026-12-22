import Stripe from "stripe";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { createRequire } from "node:module";

test("production API authentication and Stripe membership", async (t) => {
  Object.assign(process.env, {
    VERCEL: "1", NODE_ENV: "production", SUPABASE_URL: "", SUPABASE_ANON_KEY: "",
    SUPABASE_SERVICE_ROLE_KEY: "", STRIPE_SECRET_KEY: "", CRON_SECRET: "local-test",
  });
  const app = createRequire(import.meta.url)("../dist/server.cjs").default;
  const server = app.listen(0, "127.0.0.1");
  t.after(() => { server.close(); });
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port;
  assert.equal((await fetch(url + "/api/health")).status, 200);
  assert.equal((await fetch(url + "/api/stripe/status")).status, 503);
  assert.equal((await fetch(url + "/api/cron/agent-scan")).status, 401);
  process.env.STRIPE_SECRET_KEY = "sk_test_local";
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_local";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "local-test";
  const event = JSON.stringify({ type: "unhandled.test" }, null, 2);
  const signature = Stripe.webhooks.generateTestHeaderString({ payload: event, secret: "whsec_local" });
  const webhook = (body: string) => fetch(url + "/api/subscriptions/webhook", {
    method: "POST", body, headers: { "Content-Type": "application/json", "Stripe-Signature": signature },
  });
  assert.equal((await webhook(event)).status, 200);
  assert.equal((await webhook(event + " ")).status, 400);
  const auth = createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/auth/v1/user") {
      return res.end(JSON.stringify({ id: "member", email: "member@example.com" }));
    }
    const query = new URL(req.url!, url);
    const allowed = query.pathname === "/rest/v1/tenant_members" &&
      query.searchParams.get("tenant_id") === "eq.mine" && query.searchParams.get("user_id") === "eq.member";
    res.end(JSON.stringify(allowed ? [{ tenant_id: "mine" }] : []));
  }).listen(0, "127.0.0.1");
  t.after(() => { auth.close(); });
  await once(auth, "listening");
  process.env.SUPABASE_URL = "http://127.0.0.1:" + (auth.address() as AddressInfo).port;
  process.env.SUPABASE_ANON_KEY = "local-test";
  for (const path of ["/api/stripe/status", "/api/stripe/invoices/list", "/api/stripe/subscriptions/list"]) {
    assert.equal((await fetch(url + path)).status, 401);
  }
  const merchant = await fetch(url + "/api/stripe/create-invoice", {
    method: "POST", body: "{}", headers: {
      "Content-Type": "application/json", authorization: "Bearer local", "x-tenant-id": "mine",
    },
  });
  assert.equal(merchant.status, 400);
  for (const [workspace, expected] of [["", 403], ["other", 403], ["mine", 200]] as const) {
    const response = await fetch(url + "/api/stripe/status", {
      headers: { authorization: "Bearer local", "x-tenant-id": workspace },
    });
    assert.equal(response.status, expected);
  }
});
