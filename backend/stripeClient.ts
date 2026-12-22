import Stripe from "stripe";

let platform: Stripe | undefined;

export function getStripe(customApiKey?: string): Stripe | null {
  // Keep tenant credentials only for the lifetime of a request.
  if (customApiKey?.trim()) return new Stripe(customApiKey.trim());
  // Only callers explicitly requesting the platform client use the platform key.
  if (arguments.length > 0) return null;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return platform ??= new Stripe(key);
}
