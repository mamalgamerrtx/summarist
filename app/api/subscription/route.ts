import { AuthError, requireUser } from "@/lib/server/auth";
import { getPlan, stripe } from "@/lib/server/stripe";

// GET /api/subscription -> { plan } for the logged-in user.
export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    if (!stripe) return Response.json({ plan: "basic", configured: false });
    const plan = await getPlan(stripe, user.uid, user.email);
    return Response.json({ plan, configured: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return Response.json({ error: err.message }, { status: 401 });
    }
    console.error("GET /api/subscription failed:", err);
    return Response.json(
      { error: "Couldn't check your subscription" },
      { status: 500 },
    );
  }
}
