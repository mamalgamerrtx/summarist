import type { User } from "firebase/auth";
import type { Billing } from "@/lib/plans";
import type { Plan } from "@/redux/userSlice";

async function authHeader(user: User) {
  return { Authorization: `Bearer ${await user.getIdToken()}` };
}

// Asks our server (which asks Stripe) which plan this user has.
export async function fetchPlan(user: User): Promise<Plan> {
  try {
    const res = await fetch("/api/subscription", {
      headers: await authHeader(user),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data.plan;
  } catch (err) {
    console.warn("Couldn't load subscription, treating as basic:", err);
    return "basic";
  }
}

// Returns the Stripe Checkout URL to send the browser to.
export async function startCheckout(user: User, billing: Billing) {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: {
      ...(await authHeader(user)),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ billing }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data.error ?? "Couldn't start checkout.");
  }
  return data.url as string;
}
