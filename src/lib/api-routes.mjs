import schema from "../../schema/openapi.json" with { type: "json" };
import guides from "./guide-redirects.json" with { type: "json" };
import legacy from "./legacy-api-urls.json" with { type: "json" };

const base = "/api/operations/";
const methods = new Set([
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
]);

// Keep a name tied to the method and path even when more methods are added.
// starlight-openapi generates its page paths from operationId.
function slug(method, path) {
  const resource =
    path === "/"
      ? "root"
      : path
          .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
  if (!resource) throw new Error(`Missing resource name for ${path}`);
  return `${method}-${resource}`;
}

// Frozen from the original published pages. Never infer these aliases from
// today's schema: the old plugin URLs depended on the number of methods.
const aliases = new Map(
  Object.entries(legacy).map(([suffix, key]) => [
    key,
    base + (suffix ? suffix + "/" : ""),
  ]),
);
export const operations = Object.entries(schema.paths).flatMap(([path, item]) =>
  Object.keys(item)
    .filter((method) => methods.has(method))
    .map((method) => {
      const id = slug(method, path);
      const key = `${method.toUpperCase()} ${path}`;
      return {
        method: method.toUpperCase(),
        path,
        id,
        url: base + id + "/",
        legacy: aliases.get(key),
      };
    }),
);

const urls = new Set(operations.map(({ url }) => url));
if (urls.size !== operations.length)
  throw new Error("Duplicate API operation URL");
export const redirects = { ...guides };
for (const operation of operations) {
  if (operation.legacy) redirects[operation.legacy] = operation.url;
}
for (const [key, from] of aliases) {
  if (!redirects[from])
    throw new Error(`Map or retire the former API URL for ${key}`);
}
for (const [from, to] of Object.entries(redirects)) {
  if (urls.has(from) || Object.hasOwn(redirects, to))
    throw new Error(`Redirect collision at ${from}`);
  if (![from, to].every((url) => /^\/(?:[a-z0-9_-]+\/)+$/.test(url))) {
    throw new Error(`Invalid redirect path: ${from} -> ${to}`);
  }
}
