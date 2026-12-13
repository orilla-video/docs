// Editorial context for common tasks. It supplements the displayed reference
// without modifying the published contract from Core.
export const tasks = new Map([
  ["GET /health/live", "Check whether the Orilla API process is responding."],
  ["GET /health/ready", "Check whether this Orilla installation is ready to serve requests."],
  ["GET /v1/assets", "List assets in your environment. Use cursor and limit to page through the library."],
  ["GET /v1/assets/{id}", "Look up a media asset by ID to check its processing state before playback."],
  ["POST /v1/assets/import", "Import a remote media source into the library for asynchronous processing."],
  ["POST /v1/assets/{id}/playback", "Issue a temporary playback grant for an asset or a time range within it."],
  ["POST /video/v1/assets", "Create a video asset from an input URL and choose a playback policy."],
  ["POST /v1/uploads", "Start a direct upload to add a file to your Orilla installation."],
  ["POST /v1/uploads/{id}/complete", "Complete a multipart file upload so Orilla can process it."],
  ["GET /v1/quotas", "Check the quotas applied to the current Orilla environment."],
  ["GET /v1/usage", "Review media storage, ingest and delivery usage in your environment."],
  ["GET /v1/usage/export.csv", "Download a CSV report of media usage for your environment."],
]);

export function describeOperation(key, contract) {
  const prefix = contract.deprecated ? "Deprecated. " : "";
  const task = tasks.get(key);
  if (task) return prefix + task + " Orilla API " + key + ".";
  const query = (contract.parameters ?? [])
    .filter((param) => param.in === "query")
    .map((param) => param.name);
  const codes = Object.keys(contract.responses).join(", ");
  const details = query.length
    ? " Query parameters include " + query.slice(0, 3).join(", ") + "."
    : "";
  return prefix + "Orilla API reference for " + key + "." + details +
    (codes ? " Documented responses include " + codes + "." : "");
}
