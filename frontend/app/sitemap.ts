import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.KHE_PUBLIC_ORIGIN;
  if (!origin) return [];
  return [
    "/",
    "/about",
    "/explore",
    "/community",
    "/memories",
    "/notices",
    "/find-a-home",
    "/information",
  ].map((path) => ({ url: new URL(path, origin).href }));
}
