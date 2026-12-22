import type { Plan } from "@/redux/userSlice";

export type Billing = "yearly" | "monthly";

// The two plans on /choose-plan. Prices live here (not in the browser
// request) so nobody can change what they're charged.
export const PLANS: Record<
  Billing,
  {
    plan: Exclude<Plan, "basic">;
    title: string;
    priceLabel: string;
    note: string;
    amountCents: number;
    interval: "year" | "month";
    trialDays?: number;
    cta: string;
    disclaimer: string;
  }
> = {
  yearly: {
    plan: "premium-plus",
    title: "Premium Plus Yearly",
    priceLabel: "$99.99/year",
    note: "7-day free trial included",
    amountCents: 9999,
    interval: "year",
    trialDays: 7,
    cta: "Start your free 7-day trial",
    disclaimer:
      "Cancel your trial at any time before it ends, and you won’t be charged.",
  },
  monthly: {
    plan: "premium",
    title: "Premium Monthly",
    priceLabel: "$9.99/month",
    note: "No trial included",
    amountCents: 999,
    interval: "month",
    cta: "Start your first month",
    disclaimer: "30-day money back guarantee, no questions asked.",
  },
};
