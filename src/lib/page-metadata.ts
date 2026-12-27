import type { Metadata } from "next";
import { siteName, siteUrl } from "@/content/site";

type PageMetadata = { title: string; description: string; path: string; indexable?: boolean };

/**
 * Título, descrição, endereço canônico e dados de compartilhamento de uma página interna.
 * Sem NEXT_PUBLIC_SITE_URL não há endereço canônico. A página só aparece nas buscas quando o site é
 * público (NEXT_PUBLIC_INDEXABLE=true) e "indexable" não foi desligado por ela.
 */
export function pageMetadata({ title, description, path, indexable = true }: PageMetadata): Metadata {
  const fullTitle = `${title} | ${siteName}`;
  const index = process.env.NEXT_PUBLIC_INDEXABLE === "true" && indexable;
  return {
    title: fullTitle,
    description,
    robots: { index, follow: index },
    ...(siteUrl ? {
      alternates: { canonical: path },
      openGraph: { title: fullTitle, description, url: path, siteName, type: "website" as const, locale: "pt_BR", images: [{ url: "/images/og/giraffe-assessoria-og.jpg", width: 1200, height: 630, alt: siteName }] },
      twitter: { card: "summary_large_image" as const, title: fullTitle, description, images: ["/images/og/giraffe-assessoria-og.jpg"] },
    } : {}),
  };
}
