import type { MetadataRoute } from "next";

import { SITE_URL } from "@/constants/links";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/train", "/leaderboard", "/privacy", "/terms"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
