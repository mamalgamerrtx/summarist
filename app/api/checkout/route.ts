import type { NextRequest } from "next/server";
import { type Billing, PLANS } from "@/lib/plans";
import { AuthError, requireUser } from "@/lib/server/auth";
import {
  findOrCreateCustomer,
  getPlan,
  stripe,
  stripeNotConfigured,
} from "@/lib/server/stripe";

// POST /api/checkout { billing: "yearly" | "monthly" } -> { url }
// Creates a Stripe Checkout page for the logged-in user. The browser then
// goes to that URL; Stripe sends it back to /for-you when payment is done.
export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    if (!stripe) {
      return Response.json({ error: stripeNotConfigured }, { status: 503 });
    }
    if (!user.email) {
      return Response.json(
        { error: "Your account needs an email address to subscribe." },
        { status: 400 },
      );
    }

    const body = await request.json().catch(() => ({}));
    const billing = body?.billing as Billing;
    const plan = PLANS[billing];
    if (!plan) {
      return Response.json({ error: "Unknown plan" }, { status: 400 });
    }

    if ((await getPlan(stripe, user.uid, user.email)) !== "basic") {
      return Response.json(
        { error: "You already have a Premium subscription." },
        { status: 409 },
      );
    }

    const customer = await findOrCreateCustomer(stripe, user.uid, user.email);
    const origin = request.nextUrl.origin; // works locally and on Vercel

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customer.id,
      client_reference_id: user.uid,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: plan.amountCents,
            recurring: { interval: plan.interval },
            product_data: { name: `Summarist ${plan.title}` },
          },
        },
      ],
      subscription_data: {
        metadata: { uid: user.uid, plan: plan.plan },
        ...(plan.trialDays ? { trial_period_days: plan.trialDays } : {}),
      },
      success_url: `${origin}/for-you?upgraded=1`,
      cancel_url: `${origin}/choose-plan`,
    });

    return Response.json({ url: session.url });
  } catch (err) {
    if (err instanceof AuthError) {
      return Response.json({ error: err.message }, { status: 401 });
    }
    console.error("POST /api/checkout failed:", err);
    return Response.json(
      { error: "Couldn't start checkout. Please try again." },
      { status: 500 },
    );
  }
}
