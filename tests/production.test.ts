import { test } from "node:test";
import assert from "node:assert/strict";
import Stripe from "stripe";
import { simpleParser } from "mailparser";
import * as XLSX from "xlsx";
import { seal, open } from "../backend/credentials";
import { getStripe } from "../backend/stripeClient";
import { verifiedTerms } from "../backend/subscriptions";

test("credential storage binds tenant, purpose, mailbox and transport", () => {
  process.env.AARPEX_CREDENTIAL_KEY = "ab".repeat(32);
  const mail = { email: "a@example.org", smtpHost: "smtp.example.org", smtpPort: 587, imapHost: "imap.example.org", imapPort: 993 };
  const token = seal("a", "private-password", mail);
  assert.equal(open("a", token, mail), "private-password");
  assert.equal(open("a", token, mail, true), "private-password");
  assert.throws(() => open("b", token, mail));
  assert.throws(() => open("a", token));
  assert.throws(() => open("a", token, { ...mail, smtpHost: "different.example.org" }));
  assert.throws(() => open("a", token, { ...mail, imapPort: 143 }, true));
  assert.throws(() => open("a", token, { ...mail, email: "other@example.org" }));
  delete process.env.AARPEX_CREDENTIAL_KEY;
  assert.throws(() => seal("a", "secret"));
});

test("merchant requests cannot silently select the platform Stripe account", () => {
  process.env.STRIPE_SECRET_KEY = "sk_test_local";
  assert.equal(getStripe(undefined), null);
  assert.equal(getStripe("  "), null);
  assert.ok(getStripe());
});

test("verification derives the tier from Stripe and rejects unrelated or incomplete sessions", () => {
  const session = {
    status: "complete", payment_status: "no_payment_required", client_reference_id: "mine",
    mode: "subscription", customer_email: "owner@example.org",
    subscription: { id: "sub_test", status: "trialing", items: { data: [{
      current_period_end: 1800000000, quantity: 1,
      price: { currency: "usd", unit_amount: 9900, recurring: { interval: "month", interval_count: 1 } },
    }] } },
  } as Stripe.Checkout.Session;
  const check = (candidate: Stripe.Checkout.Session) => verifiedTerms(candidate, "mine", "owner@example.org");
  assert.equal(check(session)?.plan, "Pro");
  assert.equal(check({ ...session, client_reference_id: "other" }), null);
  assert.equal(check({ ...session, payment_status: "unpaid" }), null);
  assert.equal(check({ ...session, status: "expired" }), null);
  assert.equal(check({ ...session, customer_email: "other@example.org" }), null);
  const sub = session.subscription as Stripe.Subscription;
  sub.items.data[0].price.unit_amount = 2900;
  assert.equal(check(session)?.plan, "Growth");
  sub.status = "canceled";
  assert.equal(check(session), null);
});

test("mail parser converts HTML messages and preserves links", async () => {
  const mail = await simpleParser("Content-Type: text/html; charset=utf-8\r\nSubject: CRM\r\n\r\n<p>Hello <a href='https://example.org'>team</a></p>");
  assert.match(mail.text || "", /Hello team/);
  assert.match(mail.text || "", /example.org/);
});

test("spreadsheet imports preserve leading zeros and numeric values", () => {
  const data = [{ Contact: "00125", Amount: 125.5 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(data), "CRM");
  const loaded = XLSX.read(XLSX.write(book, { type: "buffer", bookType: "xlsx" }));
  assert.deepEqual(XLSX.utils.sheet_to_json(loaded.Sheets.CRM), data);
});
