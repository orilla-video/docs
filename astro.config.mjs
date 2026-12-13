import { prepareRoutes } from "./src/lib/prepare-routes.mjs";
import { redirects } from "./src/lib/api-routes.mjs";
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightOpenAPI, { openAPISidebarGroups } from "starlight-openapi";
import { loadEnv } from "vite";
import { fileURLToPath } from "node:url";

const env = loadEnv(
  process.env.NODE_ENV || "development",
  fileURLToPath(new URL(".", import.meta.url)),
  "PUBLIC_",
);

function origin(key, fallback) {
  const url = new URL(env[key] || fallback);
  if (!["https:", "http:"].includes(url.protocol) || url.href !== url.origin + "/") {
    throw new Error(key + " must be an HTTP(S) origin without a path or credentials.");
  }
  return url.origin;
}

const site = origin("PUBLIC_DOCS_URL", "http://127.0.0.1:5181");
origin("PUBLIC_SITE_URL", "http://127.0.0.1:5180");
const displaySchema = prepareRoutes();

export default defineConfig({
  site,
  trailingSlash: "always",
  redirects,
  integrations: [
    starlight({
      title: "orilla.",
      logo: {
        src: "./public/brand/orilla-logo-white.svg",
        alt: "Orilla",
        replacesTitle: true,
      },
      description: "Guides, integrations, and reference for Orilla Video.",
      defaultLocale: "root",
      locales: { root: { label: "English", lang: "en" } },
      favicon: "/favicon.svg",
      customCss: ["@fontsource-variable/manrope", "./src/styles/custom.css"],
      components: {
        Head: "./src/components/Head.astro",
        Footer: "./src/components/Footer.astro",
        SocialIcons: "./src/components/SiteLinks.astro",
      },
      sidebar: [
        {
          label: "Get started",
          items: [
            { label: "Welcome to Orilla", slug: "" },
            { label: "Why Orilla", slug: "why-orilla" },
            { label: "Fundamentals", slug: "fundamentals" },
            { label: "Getting started", slug: "getting-started" },
            { label: "Your first video with the API", slug: "quickstart" },
            { label: "Using the dashboard", slug: "dashboard-guide" },
            { label: "TypeScript SDK", slug: "integrations/sdk" },
            { label: "Webhooks", slug: "integrations/webhooks" },
          ],
        },
        {
          label: "Upload and prepare",
          items: [
            { label: "Uploads and tracks", slug: "integrations/uploads" },
            { label: "URL and HLS imports", slug: "video/imports" },
            {
              label: "Quality, watermarks, and testing",
              slug: "video/options",
            },
          ],
        },
        {
          label: "Play and share",
          items: [
            { label: "Player and embeds", slug: "player" },
            { label: "Share a clip", slug: "video/clips" },
            { label: "Access and security", slug: "security" },
          ],
        },
        {
          label: "Analyze and measure",
          items: [
            { label: "Playback analytics", slug: "analytics" },
            { label: "Comparisons and insights", slug: "data/comparisons" },
            { label: "Monitoring and real time", slug: "data/monitoring" },
            { label: "Alerts and notifications", slug: "data/notifications" },
            { label: "Usage and CSV", slug: "usage" },
          ],
        },
        {
          label: "Operate your installation",
          items: [
            { label: "Account and recovery", slug: "account" },
            { label: "Local development", slug: "local-development" },
            { label: "Docker Compose", slug: "deployment" },
            { label: "Formats and limits", slug: "reference/limits" },
            {
              label: "Implementation and validation",
              slug: "reference/status",
            },
            { label: "About the API reference", slug: "reference/api" },
          ],
        },
        ...openAPISidebarGroups,
      ],
      plugins: [
        starlightOpenAPI([
          {
            base: "api",
            label: "API reference",
            // The pinned parser escapes file URLs a second time. Pass literal
            // spaces so checkouts such as "Orilla Core" resolve correctly.
            schema: displaySchema.href.replaceAll("%20", " "),
            collapsed: true,
          },
        ]),
      ],
      credits: false,
    }),
  ],
});
