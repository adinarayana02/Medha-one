import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/app/admin", "/api/"],
    },
    sitemap: "https://medha-one.com/sitemap.xml",
  };
}
