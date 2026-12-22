import Stripe from "stripe";
import type { Plan } from "@/redux/userSlice";

// Null when STRIPE_SECRET_KEY isn't set, so the app still runs (everyone
// is on the basic plan) until the key is added to .env.local.
const key = process.env.STRIPE_SECRET_KEY;
export const stripe = key ? new Stripe(key) : null;

export const stripeNotConfigured =
  "Payments aren't set up yet: add STRIPE_SECRET_KEY to .env.local and restart the dev server.";

// Each Firebase user gets one Stripe customer, tagged with their uid.
export async function findCustomer(s: Stripe, uid: string, email: string) {
  const { data } = await s.customers.list({ email, limit: 100 });
  return data.find((c) => c.metadata?.uid === uid) ?? null;
}

export async function findOrCreateCustomer(
  s: Stripe,
  uid: string,
  email: string,
) {
  return (
    (await findCustomer(s, uid, email)) ??
    s.customers.create({ email, metadata: { uid } })
  );
}

// Stripe is the source of truth for the plan: look for an active (or
// trialing) subscription created for this uid.
export async function getPlan(
  s: Stripe,
  uid: string,
  email: string | null,
): Promise<Plan> {
  if (!email) return "basic";
  const customer = await findCustomer(s, uid, email);
  if (!customer) return "basic";
  const { data } = await s.subscriptions.list({
    customer: customer.id,
    status: "all",
    limit: 20,
  });
  const plans = data
    .filter(
      (sub) =>
        (sub.status === "active" || sub.status === "trialing") &&
        sub.metadata?.uid === uid,
    )
    .map((sub) => sub.metadata?.plan);
  if (plans.includes("premium-plus")) return "premium-plus";
  if (plans.includes("premium")) return "premium";
  return "basic";
}
