import type { MetadataRoute } from "next";
import { URL_SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/escolher", "/descobrir", "/buscar", "/meus-streamings", "/vale-a-pena", "/sobre"].map((c) => ({
    url: URL_SITE + c,
  }));
}
