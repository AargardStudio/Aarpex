import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fromRow, toRow } from "../src/lib/tenantRows";
import { hasRemovedIds } from "../src/lib/syncDiff";
import { getLeadRating } from "../src/lib/leadRating";
import { matchesBillingEmail } from "../backend/billing";

for (const table of ["leads", "invoices", "deals", "payments"] as const) {
  test(table + " keeps workspace scope through conversion", () => {
    const row = toRow(table, "current", { id: "1", tenantId: "other", tenant_id: "other", total: 0 });
    assert.deepEqual(row, { tenant_id: "current", id: "1", total: 0 });
    assert.deepEqual(fromRow(table, row), { id: "1", total: 0 });
  });
}
test("contacts schema requires membership on reads and writes", () => {
  const sql = readFileSync("supabase/companies_and_contacts_schema.sql", "utf8");
  assert.match(sql, /alter table public\.contacts enable row level security/i);
  assert.match(sql, /create policy contacts_all on public\.contacts for all\s+using \(public\.is_tenant_member\(tenant_id\)\)\s+with check \(public\.is_tenant_member\(tenant_id\)\)/i);
});
test("deal forecasts are derived on read", () => {
  const deal = fromRow("deals", { deal_value: 250, probability: 40 });
  assert.equal(deal.weightedValue, 100);
  assert.ok(!("weighted_value" in toRow("deals", "a", deal)));
});
test("lead thresholds", () => {
  assert.deepEqual([44, 45, 74, 75].map(getLeadRating), ["Cold", "Warm", "Warm", "Hot"]);
});
test("skip ID scans for unchanged sets and additions, retain deletion checks", () => {
  const seen = new Set(["1", "2"]);
  assert.equal(hasRemovedIds(seen, [2, 1, 3]), false);
  assert.equal(hasRemovedIds(seen, [1, 1]), true);
  assert.equal(hasRemovedIds(seen, []), true);
  assert.equal(hasRemovedIds(undefined, []), false);
});
test("subscription account requires a matching nonempty email", () => {
  assert.ok(matchesBillingEmail("A@example.com", "a@example.com "));
  assert.ok(!matchesBillingEmail("a@example.com", "b@example.com"));
  assert.ok(!matchesBillingEmail(null, null));
});
