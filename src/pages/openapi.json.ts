import schema from "../../schema/openapi.json";

export function GET() {
  return new Response(JSON.stringify(schema, null, 2) + "\n", {
    headers: { "Content-Type": "application/json" },
  });
}
