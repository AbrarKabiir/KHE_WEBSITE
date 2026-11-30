import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const origin = process.env.KHE_PUBLIC_ORIGIN;
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/portal", "/admin"],
    },
    sitemap: origin ? new URL("/sitemap.xml", origin).href : undefined,
  };
}
