import { headers } from "next/headers";

/**
 * Resolves the active storefront origin dynamically from request headers so the
 * app works seamlessly on temporary Hostinger preview domains as well as custom domains.
 */
export async function getSiteBaseUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  try {
    const h = await headers();
    const rawHost = h.get("x-forwarded-host") || h.get("host");
    if (rawHost) {
      const host = rawHost.split(",")[0].trim();
      const protoHeader = h.get("x-forwarded-proto")?.split(",")[0].trim();
      const proto =
        protoHeader || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
      return `${proto}://${host}`.replace(/\/$/, "");
    }
  } catch {
    // Static build pass without active HTTP request headers
  }
  return configured || "https://habbitobd.com";
}
