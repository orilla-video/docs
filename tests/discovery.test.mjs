import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { operations, redirects } from "../src/lib/api-routes.mjs";

const read = (path) => readFileSync("dist" + path, "utf8");
const root = read("/index.html").match(/rel="canonical" href="([^"]+)"/)[1];
const url = (path) => new URL(path, root).href;
const locs = (path) =>
  Array.from(read(path).matchAll(/<loc>([^<]+)<\/loc>/g), (match) => new URL(match[1]));
const pages = locs("/sitemap-index.xml").flatMap((map) => locs(map.pathname));
const paths = new Set(pages.map((page) => page.pathname));

test("the sitemap lists only canonical pages with distinct titles and descriptions", () => {
  if (process.env.PUBLIC_DOCS_URL) {
    assert.equal(root, new URL("/", process.env.PUBLIC_DOCS_URL).href);
  }
  assert.equal(paths.size, pages.length);
  assert.ok(paths.has("/") && paths.has("/reference/api/"));
  assert.ok(!paths.has("/404/"));
  const titles = new Set();
  const descriptions = new Set();
  for (const page of pages) {
    const html = read(page.pathname + "index.html");
    const head = html.split("</head>")[0];
    assert.equal(page.href, url(page.pathname));
    assert.equal(head.match(/rel="canonical"/g)?.length, 1);
    assert.ok(head.includes(`rel="canonical" href="${page.href}"`), page.href);
    assert.ok(head.includes(`property="og:url" content="${page.href}"`));
    assert.ok(head.includes(`property="og:image" content="${url("/social-card.png")}"`));
    assert.doesNotMatch(head, /noindex/);
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = head.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), page.href);
    assert.ok(description && !descriptions.has(description), page.href);
    titles.add(title);
    descriptions.add(description);
    const data = Array.from(head.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/gs),
      (match) => JSON.parse(match[1]));
    assert.equal(data[0].url, page.href);
    if (page.pathname !== "/") {
      assert.equal(data[1]["@type"], "BreadcrumbList");
      assert.equal(data[1].itemListElement.at(-1).item, page.href);
    }
  }
});

test("old URLs skip indexing and point directly at their replacements", () => {
  const map = new Set(readFileSync(".local/redirects.map", "utf8").split("\n"));
  for (const [from, to] of Object.entries(redirects)) {
    assert.ok(!paths.has(from) && paths.has(to), from);
    const html = read(from + "index.html");
    assert.match(html, /noindex/);
    assert.ok(html.includes(`rel="canonical" href="${url(to)}"`));
    for (const variant of [from, from.slice(0, -1), from + "index.html"]) {
      assert.ok(map.has(variant + " " + to + ";"), variant);
    }
  }
  assert.match(read("/404.html"), /content="noindex/);
});

test("the reference keeps every operation, original contract and crawler links", () => {
  for (const { method, path, url: route } of operations) {
    assert.ok(paths.has(route), route);
    assert.ok(read(route + "index.html").includes(`<title>${method} ${path} | Orilla API</title>`));
  }
  assert.equal(read("/openapi.json"), readFileSync("schema/openapi.json", "utf8"));
  assert.ok(read("/robots.txt").includes("Sitemap: " + url("/sitemap-index.xml")));
  const directory = read("/llms.txt");
  assert.ok(directory.includes(url("/openapi.json")));
  for (const path of paths) {
    if (path !== "/" && !path.startsWith("/api/")) assert.ok(directory.includes(url(path)), path);
  }
});
