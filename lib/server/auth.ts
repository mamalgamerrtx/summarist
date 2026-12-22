import { createRemoteJWKSet, jwtVerify } from "jose";

// Checks Firebase ID tokens the way Firebase documents it: an RS256 JWT
// signed by one of Google's published keys, issued for this project.
// Only the (public) project ID is needed, so no service account key.
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

const googleKeys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

export class AuthError extends Error {}

// Reads "Authorization: Bearer <Firebase ID token>" and returns the
// verified user. The uid comes from the token, never from the request
// body, so one user can't act as another.
export async function requireUser(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token || !projectId) throw new AuthError("Not logged in");
  try {
    const { payload } = await jwtVerify(token, googleKeys, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    });
    if (typeof payload.sub !== "string" || !payload.sub) {
      throw new Error("Token has no user id");
    }
    const email = typeof payload.email === "string" ? payload.email : null;
    return { uid: payload.sub, email };
  } catch {
    throw new AuthError("Invalid or expired login");
  }
}
