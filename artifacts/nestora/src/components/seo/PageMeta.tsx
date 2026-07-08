import { useEffect } from "react";

interface PageMetaProps {
  title: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "article";
  structuredData?: object;
}

const SITE_NAME = "Nestora";
const BASE_URL = "https://nestora.replit.app";
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80";

export function PageMeta({ title, description, image, url, type = "website", structuredData }: PageMetaProps) {
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
  const metaDescription = description || "Bangladesh's premier luxury real estate marketplace — connecting buyers, renters, and investors with the finest properties across Dhaka and beyond.";
  const metaImage = image || DEFAULT_IMAGE;
  const metaUrl = url ? `${BASE_URL}${url}` : BASE_URL;

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (name: string, content: string, property = false) => {
      const attr = property ? "property" : "name";
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const setLink = (rel: string, href: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement("link");
        el.setAttribute("rel", rel);
        document.head.appendChild(el);
      }
      el.setAttribute("href", href);
    };

    setMeta("description", metaDescription);
    setMeta("og:title", fullTitle, true);
    setMeta("og:description", metaDescription, true);
    setMeta("og:image", metaImage, true);
    setMeta("og:url", metaUrl, true);
    setMeta("og:type", type, true);
    setMeta("og:site_name", SITE_NAME, true);
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", metaDescription);
    setMeta("twitter:image", metaImage);
    setLink("canonical", metaUrl);

    if (structuredData) {
      let sd = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement | null;
      if (!sd) {
        sd = document.createElement("script");
        sd.setAttribute("type", "application/ld+json");
        document.head.appendChild(sd);
      }
      sd.textContent = JSON.stringify(structuredData);
    }
  }, [fullTitle, metaDescription, metaImage, metaUrl, type, structuredData]);

  return null;
}
