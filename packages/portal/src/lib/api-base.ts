/**
 * Portal — API base derivation.
 *
 * Extracted from SignupForm so the rule can be tested directly: getting this
 * wrong sends every request to the wrong host, and the failure looks like an
 * outage rather than a routing bug. Falls back to the public API when there is
 * no window (SSR / build).
 */

const SERVICE_SUBDOMAINS = ["api", "portal", "www", "mcp", "dev", "data", "quill"];

export function deriveApiBase(opts: {
  apiBase?: string | undefined;
  protocol?: string | undefined;
  hostname?: string | undefined;
}): string {
  const host = opts.hostname ?? (typeof window !== "undefined" ? window.location.hostname : "");
  if (opts.apiBase) {
    const base = opts.apiBase.replace(/\/$/, "");
    // A relative base such as '/api' only works behind the local dev proxy.
    // On a real host it 404s (static portal, no proxy), so ignore a stale
    // relative config and derive the api subdomain instead.
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
    if (!base.startsWith("/") || isLocal || !host) return base;
  }
  if (!host) return "https://api.maplespike.ca";
  const protocol = opts.protocol ?? (typeof window !== "undefined" ? window.location.protocol : "https:");
  const parts = host.split(".");
  const baseDomain =
    parts.length > 2 && SERVICE_SUBDOMAINS.includes(parts[0]!)
      ? parts.slice(1).join(".")
      : host;
  return `${protocol}//api.${baseDomain}`;
}

export function getApiBase(): string {
  return deriveApiBase({
    apiBase: typeof window !== "undefined" ? window.MAPLESPIKE?.apiBase : undefined,
  });
}
