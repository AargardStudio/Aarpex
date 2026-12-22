import type Stripe from "stripe";
import type { Request, Response } from "express";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getStripe } from "./stripeClient";
import { matchesBillingEmail } from "./billing";

export function subscriptionTerms(subscription: Stripe.Subscription) {
  const items = subscription.items.data;
  const price = items[0]?.price;
  if (items.length !== 1 || subscription.items.has_more || items[0].quantity !== 1 ||
      price.currency !== "usd" || price.recurring?.interval !== "month" ||
      price.recurring.interval_count !== 1) return null;
  const plan = price.unit_amount === 9900 ? "Pro" : price.unit_amount === 2900 ? "Growth" : null;
  if (!plan) return null;
  const expectedPrice = process.env["STRIPE_" + plan.toUpperCase() + "_PRICE_ID"];
  if (expectedPrice && expectedPrice !== price.id) return null;
  return {
    plan, billing_cycle: "monthly", subscription_price: price.unit_amount! / 100,
    seats_allocated: plan === "Pro" ? 10 : 5,
    subscription_id: subscription.id, subscription_status: subscription.status,
    next_billing_date: new Date(items[0].current_period_end * 1000).toISOString(),
  };
}

export function verifiedTerms(session: Stripe.Checkout.Session, tenant: string, email: string) {
  const sub = session.subscription;
  if (!tenant || session.client_reference_id !== tenant || session.mode !== "subscription" ||
      session.status !== "complete" || !["paid", "no_payment_required"].includes(session.payment_status) ||
      !matchesBillingEmail(email, session.customer_details?.email || session.customer_email) ||
      !sub || typeof sub === "string" || !["active", "trialing"].includes(sub.status)) return null;
  return subscriptionTerms(sub);
}

// Read current Stripe state, not a potentially delayed event snapshot. The
// conditional update also prevents an old subscription replacing a new one.
export async function subscriptionWebhook(req: Request, res: Response, database: () => SupabaseClient | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = getStripe();
  if (!secret || !stripe || !process.env.SUPABASE_SERVICE_ROLE_KEY) return res.sendStatus(503);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.get("stripe-signature") || "", secret);
  } catch {
    return res.sendStatus(400);
  }
  if (event.type !== "customer.subscription.updated" && event.type !== "customer.subscription.deleted" &&
      event.type !== "customer.subscription.created") return res.sendStatus(200);
  try {
    const db = database();
    if (!db) return res.sendStatus(503);
    const id = event.data.object.id;
    const { data: tenant, error } = await db.from("tenants").select("id, owner_email")
      .eq("subscription_id", id).maybeSingle();
    if (error) return res.sendStatus(503);
    if (!tenant) return res.sendStatus(200);
    const current = await stripe.subscriptions.retrieve(id, { expand: ["customer"] });
    const customer = current.customer;
    if (typeof customer === "string" || !("email" in customer) ||
        !matchesBillingEmail(tenant.owner_email, customer.email)) return res.sendStatus(409);
    const active = current.status === "active" || current.status === "trialing";
    const terms = active ? subscriptionTerms(current) : {
      subscription_status: current.status === "canceled" ? "canceled" : "past_due",
    };
    if (!terms) return res.sendStatus(409);
    const update = await db.from("tenants").update(terms).eq("id", tenant.id).eq("subscription_id", id);
    return res.sendStatus(update.error ? 503 : 200);
  } catch {
    return res.sendStatus(503);
  }
}
