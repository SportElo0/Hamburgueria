import type { MetadataRoute } from "next";
import { SITE } from "@/lib/schema";

export const dynamic = "force-static";

// Libera a busca comum e os robôs das IAs (pacote de SEO e GEO do Lucas).
const robos = ["Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Applebot-Extended"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }, ...robos.map((userAgent) => ({ userAgent, allow: "/" }))],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
