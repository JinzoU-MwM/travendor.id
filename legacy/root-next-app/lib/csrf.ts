import { env } from "./env";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function assertTrustedOrigin(request: Request) {
  if (SAFE_METHODS.has(request.method)) {
    return;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return;
  }

  if (new URL(origin).origin !== env.appBaseUrl.origin) {
    throw new Error("Untrusted request origin");
  }
}
