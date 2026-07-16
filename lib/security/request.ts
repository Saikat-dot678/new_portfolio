import type { NextRequest } from "next/server";

/** Reject cross-origin state-changing requests; cookies are SameSite as a second line of defence. */
export function isTrustedMutation(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return request.headers.get("sec-fetch-site") !== "cross-site";
  try {
    const candidate = new URL(origin);
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host;
    const protocol = request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "");
    return candidate.host === host && candidate.protocol === `${protocol}:`;
  } catch {
    return false;
  }
}
