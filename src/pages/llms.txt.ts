import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const GET: APIRoute = async ({ site, url }) => {
  const absolute = (path: string) => new URL(path, site ?? url).href;
  const guides = (await getCollection("docs"))
    .filter(({ id, data }) => id && id !== "404" && !id.startsWith("api/") && !data.draft)
    .sort((a, b) => a.id.localeCompare(b.id, "en"))
    .map(({ id, data }) => `- [${data.title}](${absolute("/" + id + "/")})` +
      (data.description ? " — " + data.description : ""));
  return new Response([
    "# Orilla documentation",
    "",
    "> Orilla Core is open-source, self-hosted software for uploading, encoding and streaming on-demand video. Each installation has its own dashboard, API and credentials.",
    "",
    "## Sources",
    "",
    "- [Orilla Core](https://github.com/orilla-video/orilla)",
    "- [Releases](https://github.com/orilla-video/orilla/releases)",
    `- [OpenAPI schema](${absolute("/openapi.json")}) — Snapshot from Core. Check /docs on your installation for its exact version.`,
    "",
    "## Guides",
    "",
    ...guides,
    "",
  ].join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
