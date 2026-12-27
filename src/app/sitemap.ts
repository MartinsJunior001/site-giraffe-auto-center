import type { MetadataRoute } from "next";
import { dataDeletionPath, giraffeCrmPath, termsOfUsePath } from "@/content/pages";
import { privacyPolicyComplete, privacyPolicyPath } from "@/content/privacy";
import { siteUrl } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.NEXT_PUBLIC_INDEXABLE !== "true" || !siteUrl) return [];
  return [
    { url: siteUrl, priority: 1 },
    { url: `${siteUrl}${giraffeCrmPath}`, priority: 0.6 },
    // A política só entra no mapa quando está completa (veja src/content/privacy.ts).
    ...(privacyPolicyComplete ? [{ url: `${siteUrl}${privacyPolicyPath}`, priority: 0.3 }] : []),
    { url: `${siteUrl}${termsOfUsePath}`, priority: 0.3 },
    { url: `${siteUrl}${dataDeletionPath}`, priority: 0.3 },
  ];
}
