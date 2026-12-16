import type { MetadataRoute } from "next";
import { absoluteSiteUrl, sitePath } from "@/lib/site-url";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: sitePath("/"),
    },
    sitemap: absoluteSiteUrl("/sitemap.xml"),
  };
}
