import { mkdirSync, writeFileSync } from "node:fs";
import schema from "../../schema/openapi.json" with { type: "json" };
import { tasks } from "./api-descriptions.mjs";
import { operations, redirects } from "./api-routes.mjs";

export function prepareRoutes() {
  // Only the plugin sees the presentation copy. /openapi.json remains the exact
  // server contract, including its original operation IDs and summaries.
  const display = structuredClone(schema);
  for (const { method, path, id } of operations) {
    const operation = display.paths[path][method.toLowerCase()];
    operation.operationId = id;
    const key = `${method} ${path}`;
    operation.summary ??= key;
    if (tasks.has(key)) operation.description ??= tasks.get(key);
  }
  const dir = new URL("../../.local/", import.meta.url);
  const file = new URL("display-schema.json", dir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify(display));

  // The same aliases power static Astro fallbacks and production HTTP 301s.
  const rules = Object.entries(redirects).flatMap(([from, to]) =>
    [from, from.slice(0, -1), from + "index.html"].map(
      (url) => `${url} ${to};\n`,
    ),
  );
  writeFileSync(new URL("redirects.map", dir), rules.join(""));
  return file;
}
