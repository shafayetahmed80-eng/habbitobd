import type { MetadataRoute } from "next";
import { getStoreSettings } from "@/lib/store-queries";
import { getSiteBaseUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const [baseUrl, settings] = await Promise.all([
    getSiteBaseUrl(),
    getStoreSettings(),
  ]);
  const allowIndex = settings.themeOptions.seoIndex ?? true;

  return {
    rules: allowIndex
      ? [
          {
            userAgent: "*",
            allow: "/",
            disallow: ["/admin", "/api/", "/checkout", "/account"],
          },
        ]
      : [
          {
            userAgent: "*",
            disallow: "/",
          },
        ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
